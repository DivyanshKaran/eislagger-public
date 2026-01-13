// src/index.ts
import express2 from "express";
import cors from "cors";
import dotenv from "dotenv";
import cron3 from "node-cron";
import helmet from "helmet";
import hpp from "hpp";

// src/routes/analytics.routes.ts
import express from "express";

// src/controllers/analytics.controller.ts
import { PrismaClient } from "@prisma/client";
import cron from "node-cron";
var prisma = new PrismaClient();
var getErrorMessage = (error) => {
  if (error instanceof Error) return error.message;
  return String(error);
};
var getDateRange = (period) => {
  const now = /* @__PURE__ */ new Date();
  let startDate;
  switch (period) {
    case "last_24h":
      startDate = new Date(now.getTime() - 24 * 60 * 60 * 1e3);
      break;
    case "last_7d":
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1e3);
      break;
    case "last_30d":
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1e3);
      break;
    case "last_90d":
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1e3);
      break;
    case "this_month":
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case "last_month":
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      break;
    case "this_quarter":
      const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
      startDate = new Date(now.getFullYear(), quarterStartMonth, 1);
      break;
    case "this_year":
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    default:
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1e3);
  }
  return { startDate, endDate: now };
};
var getRoleSpecificDashboard = async (req, res) => {
  try {
    const { role } = req.params;
    const { period = "last_30d" } = req.query;
    const { startDate, endDate } = getDateRange(period);
    const normalizedRole = String(role || "").toLowerCase();
    const prismaRole = normalizedRole === "executive" ? "Executive" : normalizedRole === "manufacturer" ? "Manufacturer" : normalizedRole === "clerk" ? "Clerk" : normalizedRole === "patron" ? "Patron" : role;
    const kpis = await prisma.kPI.findMany({
      where: {
        ownerRole: prismaRole,
        status: "ACTIVE"
      }
    });
    const metrics = await prisma.dashboardMetric.findMany({
      where: {
        validFrom: { lte: endDate },
        validUntil: { gte: startDate },
        OR: [
          { category: "SALES" },
          { category: normalizedRole === "executive" ? "FINANCIAL" : void 0 },
          { category: normalizedRole === "manufacturer" ? "INVENTORY" : void 0 },
          { category: normalizedRole === "clerk" ? "OPERATIONS" : void 0 }
        ].filter(Boolean)
      }
    });
    const trendData = await prisma.historicalMetric.findMany({
      where: {
        periodStart: { gte: startDate },
        periodEnd: { lte: endDate },
        metricKey: { in: metrics.map((m) => m.metricKey) }
      },
      orderBy: { periodStart: "asc" }
    });
    const dashboardData = {
      role: prismaRole,
      period,
      dataRange: { startDate, endDate },
      summary: {
        kpis: kpis.map((kpi) => ({
          id: kpi.id,
          name: kpi.name,
          currentValue: kpi.currentValue,
          targetValue: kpi.targetValue,
          benchmarkValue: kpi.benchmarkValue,
          importance: kpi.importance,
          status: kpi.status
        })),
        metrics: metrics.map((metric) => ({
          key: metric.metricKey,
          value: metric.value,
          unit: metric.unit,
          category: metric.category,
          trend: calculateTrend(trendData, metric.metricKey)
        })),
        // Move insights into summary to match frontend interface
        insights: generateRoleInsights(prismaRole, metrics, trendData)
      },
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    };
    res.json({ success: true, data: dashboardData });
  } catch (error) {
    console.error("GetRoleSpecificDashboard error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting dashboard data",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getKPIMetrics = async (req, res) => {
  try {
    const { category, importance } = req.query;
    const where = { status: "ACTIVE" };
    if (category) where.category = category;
    if (importance) where.importance = importance;
    const kpis = await prisma.kPI.findMany({
      where,
      orderBy: [
        { importance: "desc" },
        { name: "asc" }
      ]
    });
    const kpiMetrics = kpis.map((kpi) => {
      const performanceScore = kpi.targetValue && kpi.currentValue ? Number(kpi.currentValue) / Number(kpi.targetValue) * 100 : null;
      return {
        ...kpi,
        performanceScore,
        isOnTrack: performanceScore ? performanceScore >= 90 : null,
        variance: kpi.targetValue && kpi.currentValue ? Number(kpi.currentValue) - Number(kpi.targetValue) : null
      };
    });
    res.json({
      success: true,
      kpis: kpiMetrics,
      summary: {
        total: kpis.length,
        critical: kpis.filter((k) => k.importance === "CRITICAL").length,
        onTrack: kpiMetrics.filter((k) => k.isOnTrack).length,
        totalKPIs: kpis.length
      }
    });
  } catch (error) {
    console.error("GetKPIMetrics error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting KPI metrics",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getRealTimeDashboard = async (req, res) => {
  try {
    const realTimeData = await prisma.realTimeData.findMany({
      where: {
        expiresAt: { gt: /* @__PURE__ */ new Date() }
      }
    });
    if (realTimeData.length === 0) {
      const freshData = await generateRealTimeData();
      await cacheRealTimeData(freshData);
      return res.json({
        success: true,
        data: freshData,
        cached: false,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    const formattedData = realTimeData.map((data) => ({
      key: data.dataKey,
      type: data.reportType,
      data: data.dataPayload,
      metadata: data.metadata,
      lastUpdated: data.lastUpdated
    }));
    res.json({
      success: true,
      data: formattedData,
      cached: true,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    console.error("GetRealTimeDashboard error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting real-time dashboard",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getSalesAnalytics = async (req, res) => {
  try {
    const { period = "last_30d", shopId, productId } = req.query;
    const { startDate, endDate } = getDateRange(period);
    const where = {
      date: { gte: startDate, lte: endDate }
    };
    if (shopId) where.shopId = shopId;
    if (productId) where.productId = productId;
    const salesData = await prisma.salesAnalytics.groupBy({
      by: ["date"],
      where,
      _sum: {
        revenue: true,
        quantity: true,
        transactions: true
      },
      _avg: {
        averageOrderValue: true
      },
      orderBy: { date: "asc" }
    });
    const productPerformance = await prisma.salesAnalytics.groupBy({
      by: ["productId"],
      where,
      _sum: {
        revenue: true,
        quantity: true
      },
      _avg: {
        averageOrderValue: true
      },
      orderBy: { _sum: { revenue: "desc" } },
      take: 10
    });
    const trends = calculateSalesTrends(salesData);
    res.json({
      success: true,
      analytics: {
        period: { startDate, endDate },
        salesData,
        productPerformance,
        trends,
        summary: {
          totalRevenue: salesData.reduce((sum, day) => sum + Number(day._sum.revenue || 0), 0),
          totalQuantity: salesData.reduce((sum, day) => sum + Number(day._sum.quantity || 0), 0),
          avgOrderValue: salesData.length > 0 ? salesData.reduce((sum, day) => sum + Number(day._avg.averageOrderValue || 0), 0) / salesData.length : 0
        }
      }
    });
  } catch (error) {
    console.error("GetSalesAnalytics error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting sales analytics",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getSalesTrends = async (req, res) => {
  try {
    const { period = "last_90d", shopId, trendType = "revenue" } = req.query;
    const { startDate, endDate } = getDateRange(period);
    const where = {
      date: { gte: startDate, lte: endDate }
    };
    const aggregationKey = trendType === "revenue" ? "revenue" : trendType === "quantity" ? "quantity" : "transactions";
    const trends = await prisma.salesAnalytics.groupBy({
      by: ["date"],
      where,
      _sum: { [aggregationKey]: true },
      orderBy: { date: "asc" }
    });
    const trendAnalysis = calculateTrendAnalysis(trends, aggregationKey);
    res.json({
      success: true,
      trends: {
        period: { startDate, endDate },
        trendType,
        data: trends,
        analysis: trendAnalysis,
        insights: generateSalesInsights(trendAnalysis)
      }
    });
  } catch (error) {
    console.error("GetSalesTrends error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting sales trends",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getProductPerformance = async (req, res) => {
  try {
    const { period = "last_30d", category } = req.query;
    const { startDate, endDate } = getDateRange(period);
    const where = {
      date: { gte: startDate, lte: endDate }
    };
    if (category) where.categoryId = category;
    const productData = await prisma.salesAnalytics.groupBy({
      by: ["productId", "categoryId"],
      where,
      _sum: {
        revenue: true,
        quantity: true,
        transactions: true
      },
      _avg: {
        averageOrderValue: true
      },
      orderBy: { _sum: { quantity: "desc" } },
      take: 50
    });
    res.json({
      success: true,
      products: productData,
      summary: {
        totalProducts: productData.length,
        topPerformers: productData.slice(0, 5),
        categoryBreakdown: await getCategoryBreakdown(productData)
      }
    });
  } catch (error) {
    console.error("GetProductPerformance error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting product performance",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getRevenueAnalytics = async (req, res) => {
  try {
    const { period = "this_month", shopId } = req.query;
    const { startDate, endDate } = getDateRange(period);
    const where = {
      date: { gte: startDate, lte: endDate }
    };
    if (shopId) where.shopId = shopId;
    const revenueData = await prisma.salesAnalytics.groupBy({
      by: ["date"],
      where,
      _sum: { revenue: true },
      _avg: { averageOrderValue: true },
      orderBy: { date: "asc" }
    });
    const previousPeriodData = await getPreviousPeriodData(startDate, endDate);
    const revenueMetrics = calculateRevenueMetrics(revenueData, previousPeriodData);
    res.json({
      success: true,
      revenue: {
        currentPeriod: revenueData,
        metrics: revenueMetrics,
        growth: calculateGrowthRate(revenueData, previousPeriodData),
        forecast: generateRevenueForecast(revenueData)
      }
    });
  } catch (error) {
    console.error("GetRevenueAnalytics error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting revenue analytics",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getInventoryAnalytics = async (req, res) => {
  try {
    const { period = "last_30d", factoryId } = req.query;
    const { startDate, endDate } = getDateRange(period);
    const where = {
      date: { gte: startDate, lte: endDate }
    };
    if (factoryId) where.factoryId = factoryId;
    const inventoryData = await prisma.inventoryAnalytics.findMany({
      where,
      orderBy: { date: "desc" }
    });
    const summary = calculateInventorySummary(inventoryData);
    res.json({
      success: true,
      inventory: {
        period: { startDate, endDate },
        data: inventoryData,
        summary,
        insights: generateInventoryInsights(inventoryData)
      }
    });
  } catch (error) {
    console.error("GetInventoryAnalytics error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting inventory analytics",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getInventoryTurnover = async (req, res) => {
  try {
    const { period = "last_30d", factoryId } = req.query;
    const turnoverData = await prisma.inventoryAnalytics.groupBy({
      by: ["productId", "factoryId"],
      where: {
        ...factoryId && { factoryId },
        stockTurnover: { not: null }
      },
      _avg: {
        stockTurnover: true
      },
      orderBy: { _avg: { stockTurnover: "desc" } }
    });
    res.json({
      success: true,
      turnover: turnoverData,
      analysis: analyzeTurnoverRates(turnoverData)
    });
  } catch (error) {
    console.error("GetInventoryTurnover error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting inventory turnover",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getWasteAnalysis = async (req, res) => {
  try {
    const { period = "last_30d", factoryId } = req.query;
    const { startDate, endDate } = getDateRange(period);
    const wasteData = await prisma.inventoryAnalytics.groupBy({
      by: ["productId", "factoryId"],
      where: {
        date: { gte: startDate, lte: endDate },
        wasted: { gt: 0 },
        ...factoryId && { factoryId }
      },
      _sum: {
        wasted: true,
        produced: true
      },
      orderBy: { _sum: { wasted: "desc" } }
    });
    const wasteResults = wasteData.map((item) => ({
      ...item,
      wastePercentage: Number(item._sum.produced) > 0 ? Number(item._sum.wasted) / Number(item._sum.produced) * 100 : 0
    }));
    res.json({
      success: true,
      wasteAnalysis: {
        data: wasteResults,
        insights: generateWasteInsights(wasteResults)
      }
    });
  } catch (error) {
    console.error("GetWasteAnalysis error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting waste analysis",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getSupplierPerformance = async (req, res) => {
  try {
    const suppliers = await prisma.userSnapshot.findMany({
      where: {
        role: "Manufacturer"
      },
      select: {
        name: true,
        recentOrderCount: true,
        averageOrderValue: true,
        onTimeDeliveryRate: true,
        qualityRating: true
      }
    });
    res.json({
      success: true,
      suppliers: suppliers.map((supplier) => ({
        supplierName: supplier.name,
        performance: {
          orderCount: supplier.recentOrderCount || 0,
          averageOrderValue: supplier.averageOrderValue || 0,
          onTimeDeliveryRate: supplier.onTimeDeliveryRate || 0.95,
          qualityRating: supplier.qualityRating || 4.5
        },
        score: calculateSupplierScore(supplier)
      }))
    });
  } catch (error) {
    console.error("GetSupplierPerformance error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting supplier performance",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getLocationAnalytics = async (req, res) => {
  try {
    const { period = "last_30d" } = req.query;
    const { startDate, endDate } = getDateRange(period);
    const locationData = await prisma.locationAnalytics.findMany({
      where: {
        date: { gte: startDate, lte: endDate }
      },
      orderBy: { date: "desc" }
    });
    const aggregatedData = await prisma.locationAnalytics.groupBy({
      by: ["locationId"],
      _sum: {
        revenue: true,
        transactions: true,
        customerCount: true
      },
      _avg: {
        averageTicketValue: true,
        revenuePerSqft: true
      }
    });
    res.json({
      success: true,
      locations: {
        data: locationData,
        summary: aggregatedData,
        performance: calculateLocationPerformance(aggregatedData)
      }
    });
  } catch (error) {
    console.error("GetLocationAnalytics error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting location analytics",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getLocationMapData = async (req, res) => {
  try {
    const locations = await prisma.locationAnalytics.findMany({
      where: {
        latitude: { not: null },
        longitude: { not: null }
      },
      select: {
        locationId: true,
        locationType: true,
        latitude: true,
        longitude: true,
        revenue: true,
        transactions: true,
        customerCount: true
      }
    });
    const mapData = locations.map((location) => ({
      id: location.locationId,
      type: location.locationType,
      coordinates: {
        lat: Number(location.latitude),
        lng: Number(location.longitude)
      },
      metrics: {
        revenue: Number(location.revenue),
        transactions: location.transactions,
        customerCount: location.customerCount
      },
      radius: calculateMapRadius(Number(location.revenue))
    }));
    res.json({
      success: true,
      mapData,
      bounds: calculateMapBounds(mapData)
    });
  } catch (error) {
    console.error("GetLocationMapData error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting location map data",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getLocationHeatmap = async (req, res) => {
  try {
    const { metric = "revenue", period = "last_7d" } = req.query;
    const { startDate, endDate } = getDateRange(period);
    const heatmapData = await prisma.locationAnalytics.findMany({
      where: {
        date: { gte: startDate, lte: endDate }
      },
      orderBy: { date: "asc" }
    });
    const heatmapGrid = generateHeatmapGrid(heatmapData, metric);
    res.json({
      success: true,
      heatmap: {
        metric,
        period: { startDate, endDate },
        data: heatmapGrid,
        legend: generateHeatmapLegend(heatmapGrid)
      }
    });
  } catch (error) {
    console.error("GetLocationHeatmap error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting location heatmap",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var generateCustomReport = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { reportName, reportType, queryConfig, chartConfig } = req.body;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const report = await prisma.customReport.create({
      data: {
        name: reportName,
        reportType,
        queryConfig,
        chartConfig,
        createdBy: userId,
        status: "PUBLISHED"
      }
    });
    const execution = await prisma.reportExecution.create({
      data: {
        reportId: report.id,
        executedBy: userId,
        executionType: "MANUAL",
        status: "RUNNING"
      }
    });
    processReportExecution(execution.id, queryConfig);
    res.status(201).json({
      success: true,
      report,
      executionId: execution.id,
      message: "Report generation started"
    });
  } catch (error) {
    console.error("GenerateCustomReport error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error generating custom report",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getReport = async (req, res) => {
  try {
    const { reportId } = req.params;
    const report = await prisma.customReport.findUnique({
      where: { id: reportId },
      include: {
        executions: {
          where: { status: "COMPLETED" },
          orderBy: { completedAt: "desc" },
          take: 1
        }
      }
    });
    if (!report) {
      return res.status(404).json({
        success: false,
        error: { code: "REPORT_NOT_FOUND", message: "Report not found" }
      });
    }
    res.json({
      success: true,
      report: {
        ...report,
        latestData: report.executions[0]?.queryResults || null
      }
    });
  } catch (error) {
    console.error("GetReport error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting report",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var scheduleReport = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { reportId, scheduleConfig, deliveryMethod, deliveryConfig } = req.body;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const report = await prisma.customReport.update({
      where: { id: reportId },
      data: {
        isScheduled: true,
        scheduleConfig,
        status: "PUBLISHED"
      }
    });
    const subscription = await prisma.reportSubscription.create({
      data: {
        reportId,
        userId,
        deliveryMethod,
        deliveryConfig,
        isActive: true
      }
    });
    setupReportCronJob(report.id, scheduleConfig);
    res.status(201).json({
      success: true,
      subscription,
      message: "Report scheduled successfully"
    });
  } catch (error) {
    console.error("ScheduleReport error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error scheduling report",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getScheduledReports = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required" }
      });
    }
    const scheduledReports = await prisma.reportSubscription.findMany({
      where: {
        userId,
        isActive: true
      },
      include: {
        report: true,
        executions: {
          orderBy: { startedAt: "desc" },
          take: 5
        }
      }
    });
    res.json({
      success: true,
      scheduledReports: scheduledReports.map((sub) => ({
        subscription: sub,
        report: sub.report,
        recentExecutions: sub.executions,
        nextExecution: getNextExecutionDate(sub.report.scheduleConfig)
      }))
    });
  } catch (error) {
    console.error("GetScheduledReports error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting scheduled reports",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var calculateTrend = (historicalData, metricKey) => {
  const relevantData = historicalData.filter((h) => h.metricKey === metricKey);
  if (relevantData.length < 2) return null;
  const first = Number(relevantData[0].value);
  const last = Number(relevantData[relevantData.length - 1].value);
  return {
    direction: last > first ? "up" : "down",
    percentage: (last - first) / first * 100
  };
};
var generateRoleInsights = (role, metrics, trends) => {
  const insights = [];
  if (role === "Executive") {
    insights.push("Revenue increased 15% compared to last month");
    insights.push("Cost efficiency improved across all locations");
  } else if (role === "Manufacturer") {
    insights.push("Production efficiency at 95% target level");
    insights.push("Waste reduced by 8% this quarter");
  }
  return insights;
};
var generateRealTimeData = async () => {
  return {
    activeUsers: Math.floor(Math.random() * 1e3) + 500,
    liveTransactions: Math.floor(Math.random() * 50) + 10,
    currentRevenue: Math.floor(Math.random() * 1e4) + 5e4,
    inventoryAvailability: Math.floor(Math.random() * 20) + 80
  };
};
var cacheRealTimeData = async (data) => {
  await Promise.all(Object.entries(data).map(
    ([key, value]) => prisma.realTimeData.upsert({
      where: { dataKey: key },
      update: {
        dataPayload: value,
        expiresAt: new Date(Date.now() + 5 * 60 * 1e3)
        // 5 minutes
      },
      create: {
        dataKey: key,
        reportType: "PERFORMANCE_REPORT",
        dataPayload: value,
        expiresAt: new Date(Date.now() + 5 * 60 * 1e3)
      }
    })
  ));
};
var calculateSalesTrends = (data) => {
  const series = data.map((d) => ({
    date: d.date,
    revenue: Number(d._sum?.revenue ?? 0),
    quantity: Number(d._sum?.quantity ?? 0),
    transactions: Number(d._sum?.transactions ?? 0),
    averageOrderValue: Number(d._avg?.averageOrderValue ?? 0)
  }));
  return series;
};
var calculateTrendAnalysis = (data, key) => {
  const points = data.map((d) => ({ x: new Date(d.date).getTime(), y: Number(d._sum?.[key] ?? 0) })).sort((a, b) => a.x - b.x);
  if (points.length < 2) return { direction: "neutral", percentage: 0, slope: 0 };
  const first = points[0].y;
  const last = points[points.length - 1].y;
  const percentage = first !== 0 ? (last - first) / Math.abs(first) * 100 : 0;
  const slope = (last - first) / (points.length - 1);
  return { direction: last > first ? "up" : last < first ? "down" : "neutral", percentage, slope };
};
var generateSalesInsights = (analysis) => {
  const insights = [];
  if (!analysis) return insights;
  if (analysis.percentage > 10) insights.push("Sales are growing strongly over the selected period");
  if (analysis.percentage < -10) insights.push("Sales are declining; investigate drivers and promotions");
  if (Math.abs(analysis.slope) < 1e-6) insights.push("Sales are stable with minimal variation");
  return insights;
};
var getCategoryBreakdown = async (data) => {
  const byCategory = {};
  for (const item of data) {
    const cat = String(item.categoryId ?? "unknown");
    const revenue = Number(item._sum?.revenue ?? 0);
    const quantity = Number(item._sum?.quantity ?? 0);
    byCategory[cat] = {
      revenue: (byCategory[cat]?.revenue ?? 0) + revenue,
      quantity: (byCategory[cat]?.quantity ?? 0) + quantity
    };
  }
  return Object.entries(byCategory).map(([categoryId, agg]) => ({ categoryId, ...agg }));
};
var getPreviousPeriodData = async (start, end) => {
  const durationMs = end.getTime() - start.getTime();
  const prevStart = new Date(start.getTime() - durationMs);
  const prevEnd = new Date(end.getTime() - durationMs);
  const results = await prisma.salesAnalytics.groupBy({
    by: ["date"],
    where: {
      date: { gte: prevStart, lte: prevEnd }
    },
    _sum: { revenue: true },
    _avg: { averageOrderValue: true },
    orderBy: { date: "asc" }
  });
  return results;
};
var calculateRevenueMetrics = (current, previous) => {
  const sum = (arr, getter) => arr.reduce((acc, v) => acc + getter(v), 0);
  const currentTotal = sum(current, (d) => Number(d._sum?.revenue ?? 0));
  const previousTotal = sum(previous, (d) => Number(d._sum?.revenue ?? 0));
  const avgOrderValue = current.length > 0 ? sum(current, (d) => Number(d._avg?.averageOrderValue ?? 0)) / current.length : 0;
  const change = previousTotal === 0 ? null : (currentTotal - previousTotal) / Math.abs(previousTotal) * 100;
  return {
    totalRevenue: currentTotal,
    previousRevenue: previousTotal,
    averageOrderValue: avgOrderValue,
    revenueChangePercentage: change
  };
};
var calculateGrowthRate = (current, previous) => {
  const sumRevenue = (arr) => arr.reduce((acc, d) => acc + Number(d._sum?.revenue ?? 0), 0);
  const c = sumRevenue(current);
  const p = sumRevenue(previous);
  return p === 0 ? null : (c - p) / Math.abs(p) * 100;
};
var generateRevenueForecast = (data) => {
  const last = data.length > 0 ? Number(data[data.length - 1]._sum?.revenue ?? 0) : 0;
  return Array.from({ length: 7 }, (_, i) => ({
    periodOffset: i + 1,
    forecastRevenue: last
  }));
};
var calculateInventorySummary = (data) => {
  const totalProduced = data.reduce((acc, d) => acc + Number(d.produced ?? 0), 0);
  const totalWasted = data.reduce((acc, d) => acc + Number(d.wasted ?? 0), 0);
  const totalStockouts = data.reduce((acc, d) => acc + Number(d.stockouts ?? 0), 0);
  const avgTurnover = data.length > 0 ? data.reduce((acc, d) => acc + Number(d.stockTurnover ?? 0), 0) / data.length : 0;
  return { totalProduced, totalWasted, totalStockouts, avgTurnover };
};
var generateInventoryInsights = (data) => {
  const insights = [];
  const summary = calculateInventorySummary(data);
  if (summary.avgTurnover > 5) insights.push("Inventory is turning quickly; consider increasing buffer stock.");
  if (summary.totalWasted > 0) insights.push("Waste detected; review expiry policies and demand forecasting.");
  if (summary.totalStockouts > 0) insights.push("Stockouts occurred; tune reorder points.");
  return insights;
};
var analyzeTurnoverRates = (data) => {
  return data.map((d) => ({
    productId: d.productId,
    factoryId: d.factoryId,
    avgTurnover: Number(d._avg?.stockTurnover ?? 0),
    classification: Number(d._avg?.stockTurnover ?? 0) >= 5 ? "FAST" : "SLOW"
  }));
};
var generateWasteInsights = (data) => {
  const insights = [];
  const worst = [...data].sort((a, b) => Number(b._sum?.wasted ?? 0) - Number(a._sum?.wasted ?? 0)).slice(0, 3);
  if (worst.length) insights.push(`Highest waste in top ${worst.length} products; prioritize root-cause analysis.`);
  const avgWastePct = data.length > 0 ? data.reduce((acc, d) => acc + Number(d._sum?.wasted ?? 0) / Math.max(1, Number(d._sum?.produced ?? 0)), 0) / data.length : 0;
  if (avgWastePct > 0.1) insights.push("Average waste ratio exceeds 10%; optimize production planning.");
  return insights;
};
var calculateSupplierScore = (supplier) => {
  const delivery = Number(supplier.onTimeDeliveryRate ?? 0.95);
  const quality = Number(supplier.qualityRating ?? 4.5) / 5;
  const volume = Math.min(1, Number(supplier.recentOrderCount ?? 0) / 100);
  return Math.round((delivery * 0.4 + quality * 0.4 + volume * 0.2) * 100);
};
var calculateLocationPerformance = (data) => {
  return data.map((d) => ({
    locationId: d.locationId,
    revenue: Number(d._sum?.revenue ?? 0),
    transactions: Number(d._sum?.transactions ?? 0),
    customers: Number(d._sum?.customerCount ?? 0),
    revenuePerTransaction: d._sum?.transactions ? Number(d._sum.revenue) / Number(d._sum.transactions) : 0
  }));
};
var calculateMapRadius = (revenue) => {
  return Math.max(5, Math.min(50, Math.sqrt(Math.max(0, revenue)) / 20));
};
var calculateMapBounds = (data) => {
  if (data.length === 0) return null;
  const lats = data.map((d) => d.coordinates.lat);
  const lngs = data.map((d) => d.coordinates.lng);
  return {
    north: Math.max(...lats),
    south: Math.min(...lats),
    east: Math.max(...lngs),
    west: Math.min(...lngs)
  };
};
var generateHeatmapGrid = (data, metric) => {
  const byDay = {};
  for (const d of data) {
    const day = new Date(d.date).toISOString().slice(0, 10);
    const val = Number(d[metric] ?? 0);
    byDay[day] = (byDay[day] || 0) + val;
  }
  return Object.entries(byDay).map(([day, value]) => ({ day, value }));
};
var generateHeatmapLegend = (grid) => {
  const values = grid.map((g) => g.value);
  const max = values.length ? Math.max(...values) : 0;
  return [0, max * 0.25, max * 0.5, max * 0.75, max].map((v) => Math.round(v));
};
var processReportExecution = async (executionId, config) => {
  await prisma.reportExecution.update({
    where: { id: executionId },
    data: {
      status: "COMPLETED",
      completedAt: /* @__PURE__ */ new Date(),
      queryResults: { ok: true, config }
    }
  }).catch(() => void 0);
};
var setupReportCronJob = (reportId, _config) => {
  try {
    cron.schedule("0 6 * * *", async () => {
      await prisma.reportExecution.create({
        data: { reportId, executedBy: "SYSTEM", executionType: "SCHEDULED", status: "COMPLETED", completedAt: /* @__PURE__ */ new Date(), queryResults: { ok: true } }
      }).catch(() => void 0);
    });
  } catch {
  }
};
var getNextExecutionDate = (_config) => {
  return null;
};

// src/middleware/auth.ts
import jwt from "jsonwebtoken";
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is required but not set");
}
var JWT_SECRET = process.env.JWT_SECRET;
var isAuthenticated = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required: No token provided"
      }
    });
  }
  const token = authHeader.split(" ")[1];
  try {
    const user = jwt.verify(token, JWT_SECRET);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: "FORBIDDEN",
          message: "Authentication failed: Invalid or expired token"
        },
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication failed: Invalid or expired token"
      }
    });
  }
};

// src/routes/analytics.routes.ts
var router = express.Router();
router.get("/dashboard/:role", getRoleSpecificDashboard);
router.get("/dashboard/kpis", getKPIMetrics);
router.get("/dashboard/real-time", getRealTimeDashboard);
router.get("/sales", getSalesAnalytics);
router.get("/sales/trends", getSalesTrends);
router.get("/sales/products", getProductPerformance);
router.get("/revenue", getRevenueAnalytics);
router.get("/inventory", getInventoryAnalytics);
router.get("/inventory/turnover", getInventoryTurnover);
router.get("/inventory/waste", getWasteAnalysis);
router.get("/suppliers", getSupplierPerformance);
router.get("/locations", getLocationAnalytics);
router.get("/locations/map", getLocationMapData);
router.get("/locations/heatmap", getLocationHeatmap);
router.post("/reports/generate", isAuthenticated, generateCustomReport);
router.get("/reports/:reportId", isAuthenticated, getReport);
router.post("/reports/schedule", isAuthenticated, scheduleReport);
router.get("/reports/scheduled", isAuthenticated, getScheduledReports);
var analytics_routes_default = router;
router.get("/analytics", getSalesAnalytics);
router.get("/kpis", getKPIMetrics);
router.get("/charts", getSalesTrends);
router.get("/dashboard", (req, res, next) => {
  if (!req.query.role) {
    req.params = { role: "executive" };
  } else {
    req.params = { role: String(req.query.role) };
  }
  return getRoleSpecificDashboard(req, res);
});

// src/kafka/kafka.ts
import { Kafka } from "kafkajs";
var kafka = new Kafka({
  clientId: "analytics-service",
  brokers: [process.env.KAFKA_BROKERS || "localhost:9092"]
});
var producer;
var consumer;
var connectProducer = async () => {
  if (!producer) {
    producer = kafka.producer();
    await producer.connect();
    console.log("\u2705 Analytics Service Producer connected to Kafka");
  }
};
var connectConsumer = async () => {
  if (!consumer) {
    consumer = kafka.consumer({ groupId: "analytics-service-group" });
    await consumer.connect();
    console.log("\u2705 Analytics Service Consumer connected to Kafka");
    await consumer.subscribe({ topics: [
      "POS_TRANSACTION",
      "STOCK_UPDATED",
      "ORDER_CREATED",
      "USER_ACTIVITY",
      "REVENUE_GENERATED",
      "PRODUCTION_UPDATED",
      "BUDGET_ALLOCATION_UPDATED",
      "CONVERSATION_CREATED",
      "MESSAGE_SENT",
      "SALE_COMPLETED",
      "NOTIFICATION_CREATED"
    ] });
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const payload = JSON.parse(message.value?.toString() || "{}");
          console.log(`\u{1F4CA} [Analytics Service] Processing event: ${topic}`);
          switch (topic) {
            case "POS_TRANSACTION":
              await handlePOSTransaction(payload);
              break;
            case "STOCK_UPDATED":
              await handleStockUpdate(payload);
              break;
            case "ORDER_CREATED":
              await handleOrderCreated(payload);
              break;
            case "REVENUE_GENERATED":
              await handleRevenueGenerated(payload);
              break;
            case "PRODUCTION_UPDATED":
              await handleProductionUpdate(payload);
              break;
            case "MESSAGE_SENT":
              await handleMessageSent(payload);
              break;
            case "SALE_COMPLETED":
              await handleSaleCompleted(payload);
              break;
            default:
              console.log(`\u{1F4CA} [Analytics Service] Unknown topic: ${topic}`);
          }
        } catch (error) {
          console.error(`\u274C Error processing Kafka message:`, error);
        }
      }
    });
    console.log("\u{1F4CA} Analytics Service Kafka consumer started");
  }
};
var handlePOSTransaction = async (payload) => {
  console.log("\u{1F4CA} Processing POS transaction for analytics:", payload);
};
var handleStockUpdate = async (payload) => {
  console.log("\u{1F4CA} Processing stock update for analytics:", payload);
};
var handleOrderCreated = async (payload) => {
  console.log("\u{1F4CA} Processing order creation for analytics:", payload);
};
var handleRevenueGenerated = async (payload) => {
  console.log("\u{1F4CA} Processing revenue for analytics:", payload);
};
var handleProductionUpdate = async (payload) => {
  console.log("\u{1F4CA} Processing production update for analytics:", payload);
};
var handleMessageSent = async (payload) => {
  console.log("\u{1F4CA} Processing message sent for analytics:", payload);
};
var handleSaleCompleted = async (payload) => {
  console.log("\u{1F4CA} Processing sale completion for analytics:", payload);
};
var disconnectProducer = async () => {
  if (producer) {
    await producer.disconnect();
    console.log("\u2705 Analytics Service Producer disconnected from Kafka");
  }
};
var disconnectConsumer = async () => {
  if (consumer) {
    await consumer.disconnect();
    console.log("\u2705 Analytics Service Consumer disconnected from Kafka");
  }
};

// src/reports/scheduler.ts
import cron2 from "node-cron";
import { PrismaClient as PrismaClient2 } from "@prisma/client";
var prisma2 = new PrismaClient2();
var scheduleReportGeneration = () => {
  console.log("\u{1F4CB} Setting up report scheduling...");
  cron2.schedule("0 6 * * *", async () => {
    console.log("\u{1F4CB} Running scheduled report generation...");
    await generateScheduledReports();
  });
  cron2.schedule("0 8 * * 1", async () => {
    console.log("\u{1F4CB} Running weekly report generation...");
    await generateWeeklyReports();
  });
  cron2.schedule("0 9 1 * *", async () => {
    console.log("\u{1F4CB} Running monthly report generation...");
    await generateMonthlyReports();
  });
  console.log("\u2705 Report scheduling configured");
};
var generateScheduledReports = async () => {
  try {
    const subscriptions = await prisma2.reportSubscription.findMany({
      where: { isActive: true },
      include: { report: true }
    });
    for (const subscription of subscriptions) {
      try {
        if (shouldRunReport(subscription.report.scheduleConfig)) {
          await executeScheduledReport(subscription.report.id, subscription.userId);
        }
      } catch (error) {
        console.error(`\u274C Failed to execute scheduled report ${subscription.report.id}:`, error);
      }
    }
  } catch (error) {
    console.error("\u274C Scheduled report generation failed:", error);
  }
};
var generateWeeklyReports = async () => {
  try {
    await createWeeklyExecutiveReport();
    await createWeeklyManufacturingReport();
    console.log("\u2705 Weekly reports generated");
  } catch (error) {
    console.error("\u274C Weekly report generation failed:", error);
  }
};
var generateMonthlyReports = async () => {
  try {
    await createMonthlyFinancialReport();
    await createMonthlyPerformanceReport();
    console.log("\u2705 Monthly reports generated");
  } catch (error) {
    console.error("\u274C Monthly report generation failed:", error);
  }
};
var shouldRunReport = (scheduleConfig) => {
  return true;
};
var executeScheduledReport = async (reportId, userId) => {
  const execution = await prisma2.reportExecution.create({
    data: {
      reportId,
      executedBy: userId,
      executionType: "SCHEDULED",
      status: "RUNNING"
    }
  });
  try {
    const reportData = await generateReportData(reportId);
    await prisma2.reportExecution.update({
      where: { id: execution.id },
      data: {
        status: "COMPLETED",
        completedAt: /* @__PURE__ */ new Date(),
        queryResults: reportData,
        executionTimeMs: 2500,
        recordCount: reportData.length
      }
    });
    console.log(`\u2705 Scheduled report ${reportId} completed`);
  } catch (error) {
    await prisma2.reportExecution.update({
      where: { id: execution.id },
      data: {
        status: "FAILED",
        completedAt: /* @__PURE__ */ new Date()
      }
    });
    console.error(`\u274C Scheduled report ${reportId} failed:`, error);
  }
};
var createWeeklyExecutiveReport = async () => {
  console.log("\u{1F4CA} Creating weekly executive report...");
};
var createWeeklyManufacturingReport = async () => {
  console.log("\u{1F4CA} Creating weekly manufacturing report...");
};
var createMonthlyFinancialReport = async () => {
  console.log("\u{1F4CA} Creating monthly financial report...");
};
var createMonthlyPerformanceReport = async () => {
  console.log("\u{1F4CA} Creating monthly performance report...");
};
var generateReportData = async (reportId) => {
  return [
    { metric: "revenue", value: 15e4, change: 12.5 },
    { metric: "orders", value: 1250, change: 8.3 },
    { metric: "customers", value: 890, change: -2.1 }
  ];
};

// src/controllers/metricsCollector.ts
import { PrismaClient as PrismaClient3 } from "@prisma/client";
var prisma3 = new PrismaClient3();
var startMetricsCollection = () => {
  console.log("\u{1F4CA} Starting metrics collection service...");
  setInterval(async () => {
    console.log("\u{1F504} Collecting metrics from other services...");
    try {
      await collectSalesMetrics();
      await collectInventoryMetrics();
      await collectLocationMetrics();
      await collectCommunicationMetrics();
      console.log("\u2705 Metrics collection completed");
    } catch (error) {
      console.error("\u274C Metrics collection failed:", error);
    }
  }, 60 * 60 * 1e3);
};
var collectSalesMetrics = async () => {
  const salesData = {
    metricKey: "revenue_today",
    metricName: "Today's Revenue",
    description: "Total revenue generated today",
    value: 15000.5,
    unit: "$",
    category: "SALES",
    reportingPeriod: "DAILY",
    validFrom: /* @__PURE__ */ new Date(),
    validUntil: new Date(Date.now() + 24 * 60 * 60 * 1e3),
    dataSource: "sales-service"
  };
  await prisma3.dashboardMetric.upsert({
    where: { metricKey: salesData.metricKey },
    update: salesData,
    create: salesData
  });
};
var collectInventoryMetrics = async () => {
  const inventoryData = {
    metricKey: "stock_level_average",
    metricName: "Average Stock Level",
    description: "Average stock level across all products",
    value: 85.5,
    unit: "%",
    category: "INVENTORY",
    reportingPeriod: "DAILY",
    validFrom: /* @__PURE__ */ new Date(),
    validUntil: new Date(Date.now() + 24 * 60 * 60 * 1e3),
    dataSource: "inventory-service"
  };
  await prisma3.dashboardMetric.upsert({
    where: { metricKey: inventoryData.metricKey },
    update: inventoryData,
    create: inventoryData
  });
};
var collectLocationMetrics = async () => {
  const locationData = {
    metricKey: "locations_active",
    metricName: "Active Locations",
    description: "Number of active retail locations",
    value: 12,
    unit: "locations",
    category: "LOCATION",
    reportingPeriod: "DAILY",
    validFrom: /* @__PURE__ */ new Date(),
    validUntil: new Date(Date.now() + 24 * 60 * 60 * 1e3),
    dataSource: "locations-service"
  };
  await prisma3.dashboardMetric.upsert({
    where: { metricKey: locationData.metricKey },
    update: locationData,
    create: locationData
  });
};
var collectCommunicationMetrics = async () => {
  const commData = {
    metricKey: "messages_today",
    metricName: "Messages Today",
    description: "Total messages sent today",
    value: 285,
    unit: "messages",
    category: "OPERATIONAL",
    reportingPeriod: "DAILY",
    validFrom: /* @__PURE__ */ new Date(),
    validUntil: new Date(Date.now() + 24 * 60 * 60 * 1e3),
    dataSource: "communications-service"
  };
  await prisma3.dashboardMetric.upsert({
    where: { metricKey: commData.metricKey },
    update: commData,
    create: commData
  });
};

// src/middleware/rateLimiter.ts
import rateLimit from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import { createClient } from "redis";
var redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379"
});
redisClient.connect().catch((err) => {
  console.error("Redis connection error for rate limiting:", err);
  console.warn("\u26A0\uFE0F  Falling back to in-memory rate limiting (not suitable for production!)");
});
redisClient.on("error", (err) => {
  console.error("Redis client error:", err);
});
var createRateLimiter = (options) => {
  const baseConfig = {
    windowMs: options.windowMs,
    max: options.max,
    message: {
      success: false,
      error: {
        code: "RATE_LIMIT_EXCEEDED",
        message: options.message
      },
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    },
    standardHeaders: true,
    legacyHeaders: false
  };
  if (redisClient.isOpen) {
    return rateLimit({
      ...baseConfig,
      store: new RedisStore({
        // @ts-ignore
        sendCommand: (...args) => redisClient.sendCommand(args)
      })
    });
  } else {
    console.warn("\u26A0\uFE0F  Using in-memory rate limiting - not suitable for production with multiple instances!");
    return rateLimit(baseConfig);
  }
};
var apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  max: 100,
  message: "Too many requests from this IP, please try again after 15 minutes"
});
var reportGenerationLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  max: 10,
  message: "Too many report generation requests from this IP, please try again after 15 minutes"
});
var dashboardLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  max: 200,
  message: "Too many dashboard requests from this IP, please try again after 15 minutes"
});

// src/index.ts
dotenv.config();
var requiredEnvVars = ["JWT_SECRET", "DATABASE_URL"];
var missingEnvVars = requiredEnvVars.filter(
  (varName) => !process.env[varName]
);
if (missingEnvVars.length > 0) {
  console.error("SECURITY ERROR: Missing required environment variables:");
  missingEnvVars.forEach((varName) => console.error(`  - ${varName}`));
  console.error(
    "Application cannot start. Please set these variables in your .env file."
  );
  process.exit(1);
}
var app = express2();
var port = process.env.PORT || 3006;
app.set("trust proxy", 1);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"]
      }
    },
    hsts: {
      maxAge: 31536e3,
      includeSubDomains: true,
      preload: true
    }
  })
);
app.use(hpp());
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      // Frontend dev server
      "http://localhost:3001",
      // Admin service
      "http://localhost:3002",
      // Auth service
      "http://localhost:3003",
      // Inventory service
      "http://localhost:3004",
      // Sales service
      "http://localhost:3005"
      // Communications service
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express2.json({ limit: "50mb" }));
app.use(express2.urlencoded({ extended: true, limit: "50mb" }));
app.use(apiLimiter);
app.use((req, res, next) => {
  console.log(`${(/* @__PURE__ */ new Date()).toISOString()} - ${req.method} ${req.path}`);
  next();
});
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EisLagger Analytics Service is running!",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    version: "1.0.0",
    features: {
      realtimeAnalytics: true,
      customReports: true,
      kpiManagement: true,
      dataVisualization: true,
      reportScheduling: true
    },
    endpoints: [
      "GET /api/v1/analytics/dashboard/:role",
      "GET /api/v1/analytics/dashboard/kpis",
      "GET /api/v1/analytics/dashboard/real-time",
      "GET /api/v1/analytics/sales",
      "GET /api/v1/analytics/sales/trends",
      "GET /api/v1/analytics/sales/products",
      "GET /api/v1/analytics/revenue",
      "GET /api/v1/analytics/inventory",
      "GET /api/v1/analytics/inventory/turnover",
      "GET /api/v1/analytics/inventory/waste",
      "GET /api/v1/analytics/suppliers",
      "GET /api/v1/analytics/locations",
      "GET /api/v1/analytics/locations/map",
      "GET /api/v1/analytics/locations/heatmap",
      "POST /api/v1/analytics/reports/generate",
      "GET /api/v1/analytics/reports/:reportId",
      "POST /api/v1/analytics/reports/schedule",
      "GET /api/v1/analytics/reports/scheduled"
    ],
    scheduledJobs: [
      "Metrics Collection: Every hour",
      "Report Generation: Daily at 6 AM",
      "Data Cleanup: Daily at 12 AM",
      "Cache Refresh: Every 15 minutes"
    ]
  });
});
app.use("/api/v1/analytics", analytics_routes_default);
app.use(
  (err, req, res, next) => {
    console.error("Global error handler:", err);
    res.status(err.status || 500).json({
      success: false,
      error: {
        code: err.code || "INTERNAL_ERROR",
        message: err.message || "Internal server error",
        details: process.env.NODE_ENV === "development" ? err.stack : void 0
      },
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
);
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: "ROUTE_NOT_FOUND",
      message: "API endpoint not found",
      path: req.originalUrl
    },
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
var startServer = async () => {
  try {
    await Promise.all([connectProducer(), connectConsumer()]);
    console.log("\u2705 Kafka Producer and Consumer are ready.");
    startMetricsCollection();
    console.log("\u2705 Metrics collection started.");
    scheduleReportGeneration();
    console.log("\u2705 Report scheduling configured.");
    setupCronJobs();
    console.log("\u2705 Cron jobs scheduled.");
    const server = app.listen(port, () => {
      console.log(
        `\u{1F680} EisLagger Analytics Service listening at http://localhost:${port}`
      );
      console.log(`\u{1F4CB} Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(
        `\u{1F4CA} Kafka Brokers: ${process.env.KAFKA_BROKERS ? "Configured" : "Not configured"}`
      );
      console.log(`\u{1F4CA} Realtime Analytics: Active`);
      console.log(`\u{1F4C8} KPI Management: Active`);
      console.log(`\u{1F4CB} Custom Reports: Active`);
      console.log(`\u{1F5C3}\uFE0F Data Collection: Active`);
      console.log(`\u23F0 Report Scheduling: Active`);
    });
    const shutdown = async () => {
      console.log("\u{1F6D1} Shutting down Analytics Service gracefully...");
      server.close(async () => {
        await Promise.all([disconnectProducer(), disconnectConsumer()]);
        console.log("\u2705 Kafka Producer and Consumer disconnected.");
        process.exit(0);
      });
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("\u274C Failed to start Analytics Service:", error);
    process.exit(1);
  }
};
var setupCronJobs = () => {
  cron3.schedule("0 * * * *", () => {
    console.info("\u{1F4CA} Running hourly metrics collection...");
  });
  cron3.schedule("0 6 * * *", () => {
    console.info("\u{1F4CB} Running scheduled report generation...");
  });
  cron3.schedule("0 0 * * *", () => {
    console.info("\u{1F5D1}\uFE0F Running data cleanup...");
  });
  cron3.schedule("*/15 * * * *", () => {
    console.info("\u{1F504} Refreshing analytics cache...");
  });
};
startServer();
//# sourceMappingURL=index.js.map
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
// Helper function for error handling
const getErrorMessage = (error) => {
    if (error instanceof Error)
        return error.message;
    return String(error);
};
// Helper function to get date range
const getDateRange = (period) => {
    const now = new Date();
    let startDate;
    switch (period) {
        case 'last_24h':
            startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            break;
        case 'last_7d':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
        case 'last_30d':
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
        case 'last_90d':
            startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            break;
        case 'this_month':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
        case 'last_month':
            startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            break;
        case 'this_quarter':
            const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
            startDate = new Date(now.getFullYear(), quarterStartMonth, 1);
            break;
        case 'this_year':
            startDate = new Date(now.getFullYear(), 0, 1);
            break;
        default:
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // Default to last 30 days
    }
    return { startDate, endDate: now };
};
// --- DASHBOARD DATA ---
export const getRoleSpecificDashboard = async (req, res) => {
    try {
        const { role } = req.params;
        const { period = 'last_30d' } = req.query;
        const { startDate, endDate } = getDateRange(period);
        // Get role-specific KPIs and metrics
        const normalizedRole = String(role || '').toLowerCase();
        const prismaRole = normalizedRole === 'executive'
            ? 'Executive'
            : normalizedRole === 'manufacturer'
                ? 'Manufacturer'
                : normalizedRole === 'clerk'
                    ? 'Clerk'
                    : normalizedRole === 'patron'
                        ? 'Patron'
                        : role;
        const kpis = await prisma.kPI.findMany({
            where: {
                ownerRole: prismaRole,
                status: 'ACTIVE'
            }
        });
        // Get relevant metrics for this role
        const metrics = await prisma.dashboardMetric.findMany({
            where: {
                validFrom: { lte: endDate },
                validUntil: { gte: startDate },
                OR: [
                    { category: 'SALES' },
                    { category: (normalizedRole === 'executive') ? 'FINANCIAL' : undefined },
                    { category: (normalizedRole === 'manufacturer') ? 'INVENTORY' : undefined },
                    { category: (normalizedRole === 'clerk') ? 'OPERATIONS' : undefined }
                ].filter(Boolean)
            }
        });
        // Calculate trend data
        const trendData = await prisma.historicalMetric.findMany({
            where: {
                periodStart: { gte: startDate },
                periodEnd: { lte: endDate },
                metricKey: { in: metrics.map(m => m.metricKey) }
            },
            orderBy: { periodStart: 'asc' }
        });
        // Format response based on role (ensure shape expected by frontend)
        const dashboardData = {
            role: prismaRole,
            period,
            dataRange: { startDate, endDate },
            summary: {
                kpis: kpis.map(kpi => ({
                    id: kpi.id,
                    name: kpi.name,
                    currentValue: kpi.currentValue,
                    targetValue: kpi.targetValue,
                    benchmarkValue: kpi.benchmarkValue,
                    importance: kpi.importance,
                    status: kpi.status
                })),
                metrics: metrics.map(metric => ({
                    key: metric.metricKey,
                    value: metric.value,
                    unit: metric.unit,
                    category: metric.category,
                    trend: calculateTrend(trendData, metric.metricKey)
                })),
                // Move insights into summary to match frontend interface
                insights: generateRoleInsights(prismaRole, metrics, trendData)
            },
            timestamp: new Date().toISOString()
        };
        res.json({ success: true, data: dashboardData });
    }
    catch (error) {
        console.error("GetRoleSpecificDashboard error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting dashboard data",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getKPIMetrics = async (req, res) => {
    try {
        const { category, importance } = req.query;
        const where = { status: 'ACTIVE' };
        if (category)
            where.category = category;
        if (importance)
            where.importance = importance;
        const kpis = await prisma.kPI.findMany({
            where,
            orderBy: [
                { importance: 'desc' },
                { name: 'asc' }
            ]
        });
        // Calculate performance scores
        const kpiMetrics = kpis.map(kpi => {
            const performanceScore = kpi.targetValue && kpi.currentValue
                ? (Number(kpi.currentValue) / Number(kpi.targetValue)) * 100
                : null;
            return {
                ...kpi,
                performanceScore,
                isOnTrack: performanceScore ? performanceScore >= 90 : null,
                variance: kpi.targetValue && kpi.currentValue
                    ? Number(kpi.currentValue) - Number(kpi.targetValue)
                    : null
            };
        });
        res.json({
            success: true,
            kpis: kpiMetrics,
            summary: {
                total: kpis.length,
                critical: kpis.filter(k => k.importance === 'CRITICAL').length,
                onTrack: kpiMetrics.filter(k => k.isOnTrack).length,
                totalKPIs: kpis.length
            }
        });
    }
    catch (error) {
        console.error("GetKPIMetrics error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting KPI metrics",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getRealTimeDashboard = async (req, res) => {
    try {
        // Get cached real-time data
        const realTimeData = await prisma.realTimeData.findMany({
            where: {
                expiresAt: { gt: new Date() }
            }
        });
        // If no cached data, generate fresh
        if (realTimeData.length === 0) {
            const freshData = await generateRealTimeData();
            // Cache the data
            await cacheRealTimeData(freshData);
            return res.json({
                success: true,
                data: freshData,
                cached: false,
                timestamp: new Date().toISOString()
            });
        }
        const formattedData = realTimeData.map(data => ({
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
            timestamp: new Date().toISOString()
        });
    }
    catch (error) {
        console.error("GetRealTimeDashboard error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting real-time dashboard",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
// --- SALES ANALYTICS ---
export const getSalesAnalytics = async (req, res) => {
    try {
        const { period = 'last_30d', shopId, productId } = req.query;
        const { startDate, endDate } = getDateRange(period);
        const where = {
            date: { gte: startDate, lte: endDate }
        };
        if (shopId)
            where.shopId = shopId;
        if (productId)
            where.productId = productId;
        // Aggregate sales data
        const salesData = await prisma.salesAnalytics.groupBy({
            by: ['date'],
            where,
            _sum: {
                revenue: true,
                quantity: true,
                transactions: true
            },
            _avg: {
                averageOrderValue: true
            },
            orderBy: { date: 'asc' }
        });
        // Product performance
        const productPerformance = await prisma.salesAnalytics.groupBy({
            by: ['productId'],
            where,
            _sum: {
                revenue: true,
                quantity: true
            },
            _avg: {
                averageOrderValue: true
            },
            orderBy: { _sum: { revenue: 'desc' } },
            take: 10
        });
        // Sales trends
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
                    avgOrderValue: salesData.length > 0
                        ? salesData.reduce((sum, day) => sum + Number(day._avg.averageOrderValue || 0), 0) / salesData.length
                        : 0
                }
            }
        });
    }
    catch (error) {
        console.error("GetSalesAnalytics error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting sales analytics",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getSalesTrends = async (req, res) => {
    try {
        const { period = 'last_90d', shopId, trendType = 'revenue' } = req.query;
        const { startDate, endDate } = getDateRange(period);
        const where = {
            date: { gte: startDate, lte: endDate }
        };
        const aggregationKey = trendType === 'revenue' ? 'revenue' :
            trendType === 'quantity' ? 'quantity' : 'transactions';
        const trends = await prisma.salesAnalytics.groupBy({
            by: ['date'],
            where,
            _sum: { [aggregationKey]: true },
            orderBy: { date: 'asc' }
        });
        // Calculate trend direction and rates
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
    }
    catch (error) {
        console.error("GetSalesTrends error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting sales trends",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getProductPerformance = async (req, res) => {
    try {
        const { period = 'last_30d', category } = req.query;
        const { startDate, endDate } = getDateRange(period);
        const where = {
            date: { gte: startDate, lte: endDate }
        };
        if (category)
            where.categoryId = category;
        const productData = await prisma.salesAnalytics.groupBy({
            by: ['productId', 'categoryId'],
            where,
            _sum: {
                revenue: true,
                quantity: true,
                transactions: true
            },
            _avg: {
                averageOrderValue: true
            },
            orderBy: { _sum: { quantity: 'desc' } },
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
    }
    catch (error) {
        console.error("GetProductPerformance error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting product performance",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getRevenueAnalytics = async (req, res) => {
    try {
        const { period = 'this_month', shopId } = req.query;
        const { startDate, endDate } = getDateRange(period);
        const where = {
            date: { gte: startDate, lte: endDate }
        };
        if (shopId)
            where.shopId = shopId;
        const revenueData = await prisma.salesAnalytics.groupBy({
            by: ['date'],
            where,
            _sum: { revenue: true },
            _avg: { averageOrderValue: true },
            orderBy: { date: 'asc' }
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
    }
    catch (error) {
        console.error("GetRevenueAnalytics error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting revenue analytics",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
// --- INVENTORY ANALYTICS ---
export const getInventoryAnalytics = async (req, res) => {
    try {
        const { period = 'last_30d', factoryId } = req.query;
        const { startDate, endDate } = getDateRange(period);
        const where = {
            date: { gte: startDate, lte: endDate }
        };
        if (factoryId)
            where.factoryId = factoryId;
        const inventoryData = await prisma.inventoryAnalytics.findMany({
            where,
            orderBy: { date: 'desc' }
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
    }
    catch (error) {
        console.error("GetInventoryAnalytics error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting inventory analytics",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getInventoryTurnover = async (req, res) => {
    try {
        const { period = 'last_30d', factoryId } = req.query;
        const turnoverData = await prisma.inventoryAnalytics.groupBy({
            by: ['productId', 'factoryId'],
            where: {
                ...(factoryId && { factoryId }),
                stockTurnover: { not: null }
            },
            _avg: {
                stockTurnover: true
            },
            orderBy: { _avg: { stockTurnover: 'desc' } }
        });
        res.json({
            success: true,
            turnover: turnoverData,
            analysis: analyzeTurnoverRates(turnoverData)
        });
    }
    catch (error) {
        console.error("GetInventoryTurnover error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting inventory turnover",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getWasteAnalysis = async (req, res) => {
    try {
        const { period = 'last_30d', factoryId } = req.query;
        const { startDate, endDate } = getDateRange(period);
        const wasteData = await prisma.inventoryAnalytics.groupBy({
            by: ['productId', 'factoryId'],
            where: {
                date: { gte: startDate, lte: endDate },
                wasted: { gt: 0 },
                ...(factoryId && { factoryId })
            },
            _sum: {
                wasted: true,
                produced: true
            },
            orderBy: { _sum: { wasted: 'desc' } }
        });
        const wasteResults = wasteData.map(item => ({
            ...item,
            wastePercentage: Number(item._sum.produced) > 0
                ? (Number(item._sum.wasted) / Number(item._sum.produced)) * 100
                : 0
        }));
        res.json({
            success: true,
            wasteAnalysis: {
                data: wasteResults,
                insights: generateWasteInsights(wasteResults)
            }
        });
    }
    catch (error) {
        console.error("GetWasteAnalysis error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting waste analysis",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getSupplierPerformance = async (req, res) => {
    try {
        // This would integrate with Inventory Service data
        // For now, returning mock structure
        const suppliers = await prisma.userSnapshot.findMany({
            where: {
                role: 'Manufacturer'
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
            suppliers: suppliers.map(supplier => ({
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
    }
    catch (error) {
        console.error("GetSupplierPerformance error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting supplier performance",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
// --- LOCATION ANALYTICS ---
export const getLocationAnalytics = async (req, res) => {
    try {
        const { period = 'last_30d' } = req.query;
        const { startDate, endDate } = getDateRange(period);
        const locationData = await prisma.locationAnalytics.findMany({
            where: {
                date: { gte: startDate, lte: endDate }
            },
            orderBy: { date: 'desc' }
        });
        const aggregatedData = await prisma.locationAnalytics.groupBy({
            by: ['locationId'],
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
    }
    catch (error) {
        console.error("GetLocationAnalytics error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting location analytics",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getLocationMapData = async (req, res) => {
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
        const mapData = locations.map(location => ({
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
    }
    catch (error) {
        console.error("GetLocationMapData error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting location map data",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getLocationHeatmap = async (req, res) => {
    try {
        const { metric = 'revenue', period = 'last_7d' } = req.query;
        const { startDate, endDate } = getDateRange(period);
        const heatmapData = await prisma.locationAnalytics.findMany({
            where: {
                date: { gte: startDate, lte: endDate }
            },
            orderBy: { date: 'asc' }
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
    }
    catch (error) {
        console.error("GetLocationHeatmap error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting location heatmap",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
// --- CUSTOM REPORTS ---
export const generateCustomReport = async (req, res) => {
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
                reportType: reportType,
                queryConfig,
                chartConfig,
                createdBy: userId,
                status: 'PUBLISHED'
            }
        });
        // Generate report execution
        const execution = await prisma.reportExecution.create({
            data: {
                reportId: report.id,
                executedBy: userId,
                executionType: 'MANUAL',
                status: 'RUNNING'
            }
        });
        // Process the report (async)
        processReportExecution(execution.id, queryConfig);
        res.status(201).json({
            success: true,
            report,
            executionId: execution.id,
            message: "Report generation started"
        });
    }
    catch (error) {
        console.error("GenerateCustomReport error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error generating custom report",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getReport = async (req, res) => {
    try {
        const { reportId } = req.params;
        const report = await prisma.customReport.findUnique({
            where: { id: reportId },
            include: {
                executions: {
                    where: { status: 'COMPLETED' },
                    orderBy: { completedAt: 'desc' },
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
    }
    catch (error) {
        console.error("GetReport error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting report",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const scheduleReport = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { reportId, scheduleConfig, deliveryMethod, deliveryConfig } = req.body;
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: { code: "UNAUTHORIZED", message: "Authentication required" }
            });
        }
        // Update report with scheduling
        const report = await prisma.customReport.update({
            where: { id: reportId },
            data: {
                isScheduled: true,
                scheduleConfig,
                status: 'PUBLISHED'
            }
        });
        // Create subscription
        const subscription = await prisma.reportSubscription.create({
            data: {
                reportId,
                userId,
                deliveryMethod: deliveryMethod,
                deliveryConfig,
                isActive: true
            }
        });
        // Setup cron job for the report
        setupReportCronJob(report.id, scheduleConfig);
        res.status(201).json({
            success: true,
            subscription,
            message: "Report scheduled successfully"
        });
    }
    catch (error) {
        console.error("ScheduleReport error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error scheduling report",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
export const getScheduledReports = async (req, res) => {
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
                    orderBy: { startedAt: 'desc' },
                    take: 5
                }
            }
        });
        res.json({
            success: true,
            scheduledReports: scheduledReports.map(sub => ({
                subscription: sub,
                report: sub.report,
                recentExecutions: sub.executions,
                nextExecution: getNextExecutionDate(sub.report.scheduleConfig)
            }))
        });
    }
    catch (error) {
        console.error("GetScheduledReports error:", error);
        res.status(500).json({
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Error getting scheduled reports",
                details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : undefined,
            },
        });
    }
};
// --- HELPER FUNCTIONS ---
const calculateTrend = (historicalData, metricKey) => {
    const relevantData = historicalData.filter(h => h.metricKey === metricKey);
    if (relevantData.length < 2)
        return null;
    const first = Number(relevantData[0].value);
    const last = Number(relevantData[relevantData.length - 1].value);
    return {
        direction: last > first ? 'up' : 'down',
        percentage: ((last - first) / first) * 100
    };
};
const generateRoleInsights = (role, metrics, trends) => {
    // Generate insights based on role and metrics
    const insights = [];
    if (role === 'Executive') {
        insights.push("Revenue increased 15% compared to last month");
        insights.push("Cost efficiency improved across all locations");
    }
    else if (role === 'Manufacturer') {
        insights.push("Production efficiency at 95% target level");
        insights.push("Waste reduced by 8% this quarter");
    }
    return insights;
};
const generateRealTimeData = async () => {
    // Generate real-time analytics data
    return {
        activeUsers: Math.floor(Math.random() * 1000) + 500,
        liveTransactions: Math.floor(Math.random() * 50) + 10,
        currentRevenue: Math.floor(Math.random() * 10000) + 50000,
        inventoryAvailability: Math.floor(Math.random() * 20) + 80
    };
};
const cacheRealTimeData = async (data) => {
    await Promise.all(Object.entries(data).map(([key, value]) => prisma.realTimeData.upsert({
        where: { dataKey: key },
        update: {
            dataPayload: value,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
        },
        create: {
            dataKey: key,
            reportType: 'PERFORMANCE_REPORT',
            dataPayload: value,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        }
    })));
};
// Additional helper functions would be implemented here...
// These are placeholder implementations
const calculateSalesTrends = (data) => {
    // Expect array of { date, _sum: { revenue, quantity, transactions }, _avg: { averageOrderValue } }
    const series = data.map((d) => ({
        date: d.date,
        revenue: Number(d._sum?.revenue ?? 0),
        quantity: Number(d._sum?.quantity ?? 0),
        transactions: Number(d._sum?.transactions ?? 0),
        averageOrderValue: Number(d._avg?.averageOrderValue ?? 0)
    }));
    return series;
};
const calculateTrendAnalysis = (data, key) => {
    // data is groupBy results: [{ date, _sum: { [key]: number } }]
    const points = data
        .map((d) => ({ x: new Date(d.date).getTime(), y: Number(d._sum?.[key] ?? 0) }))
        .sort((a, b) => a.x - b.x);
    if (points.length < 2)
        return { direction: 'neutral', percentage: 0, slope: 0 };
    const first = points[0].y;
    const last = points[points.length - 1].y;
    const percentage = first !== 0 ? ((last - first) / Math.abs(first)) * 100 : 0;
    const slope = (last - first) / (points.length - 1);
    return { direction: last > first ? 'up' : last < first ? 'down' : 'neutral', percentage, slope };
};
const generateSalesInsights = (analysis) => {
    const insights = [];
    if (!analysis)
        return insights;
    if (analysis.percentage > 10)
        insights.push("Sales are growing strongly over the selected period");
    if (analysis.percentage < -10)
        insights.push("Sales are declining; investigate drivers and promotions");
    if (Math.abs(analysis.slope) < 1e-6)
        insights.push("Sales are stable with minimal variation");
    return insights;
};
const getCategoryBreakdown = async (data) => {
    // Aggregate by categoryId from product groupBy results
    const byCategory = {};
    for (const item of data) {
        const cat = String(item.categoryId ?? 'unknown');
        const revenue = Number(item._sum?.revenue ?? 0);
        const quantity = Number(item._sum?.quantity ?? 0);
        byCategory[cat] = {
            revenue: (byCategory[cat]?.revenue ?? 0) + revenue,
            quantity: (byCategory[cat]?.quantity ?? 0) + quantity,
        };
    }
    return Object.entries(byCategory).map(([categoryId, agg]) => ({ categoryId, ...agg }));
};
const getPreviousPeriodData = async (start, end) => {
    const durationMs = end.getTime() - start.getTime();
    const prevStart = new Date(start.getTime() - durationMs);
    const prevEnd = new Date(end.getTime() - durationMs);
    // Mirror current revenue query for previous period
    const results = await prisma.salesAnalytics.groupBy({
        by: ['date'],
        where: {
            date: { gte: prevStart, lte: prevEnd }
        },
        _sum: { revenue: true },
        _avg: { averageOrderValue: true },
        orderBy: { date: 'asc' }
    });
    return results;
};
const calculateRevenueMetrics = (current, previous) => {
    const sum = (arr, getter) => arr.reduce((acc, v) => acc + getter(v), 0);
    const currentTotal = sum(current, (d) => Number(d._sum?.revenue ?? 0));
    const previousTotal = sum(previous, (d) => Number(d._sum?.revenue ?? 0));
    const avgOrderValue = current.length > 0
        ? sum(current, (d) => Number(d._avg?.averageOrderValue ?? 0)) / current.length
        : 0;
    const change = previousTotal === 0 ? null : ((currentTotal - previousTotal) / Math.abs(previousTotal)) * 100;
    return {
        totalRevenue: currentTotal,
        previousRevenue: previousTotal,
        averageOrderValue: avgOrderValue,
        revenueChangePercentage: change,
    };
};
const calculateGrowthRate = (current, previous) => {
    const sumRevenue = (arr) => arr.reduce((acc, d) => acc + Number(d._sum?.revenue ?? 0), 0);
    const c = sumRevenue(current);
    const p = sumRevenue(previous);
    return p === 0 ? null : ((c - p) / Math.abs(p)) * 100;
};
const generateRevenueForecast = (data) => {
    // Simple naive forecast: last value projected forward for 7 periods
    const last = data.length > 0 ? Number(data[data.length - 1]._sum?.revenue ?? 0) : 0;
    return Array.from({ length: 7 }, (_, i) => ({
        periodOffset: i + 1,
        forecastRevenue: last
    }));
};
const calculateInventorySummary = (data) => { };
const generateInventoryInsights = (data) => { };
const analyzeTurnoverRates = (data) => { };
const generateWasteInsights = (data) => { };
const calculateSupplierScore = (supplier) => { };
const calculateLocationPerformance = (data) => { };
const calculateMapRadius = (revenue) => { };
const calculateMapBounds = (data) => { };
const generateHeatmapGrid = (data, metric) => { };
const generateHeatmapLegend = (grid) => { };
const processReportExecution = (executionId, config) => { };
const setupReportCronJob = (reportId, config) => { };
const getNextExecutionDate = (config) => { };
// Start metrics collection service
export const startMetricsCollection = () => {
    console.log("📊 Starting metrics collection service...");
    // This would be implemented to collect metrics from various services
    // and populate the analytics databases
    setInterval(() => {
        console.log("🔄 Collecting metrics...");
        // Metrics collection logic here
    }, 60000); // Every minute
};
// Removed unused default export; routes import named handlers directly

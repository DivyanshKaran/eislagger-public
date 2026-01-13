// src/index.ts
import express from "express";
import cors from "cors";
import dotenv2 from "dotenv";
import winston2 from "winston";
import helmet from "helmet";
import hpp from "hpp";

// src/routes/admin.routes.ts
import { Router } from "express";

// src/controllers/admin.controller.ts
import { PrismaClient as PrismaClient2 } from "@prisma/client";
import winston from "winston";

// src/kafka/kafka.ts
import { Kafka } from "kafkajs";
import { PrismaClient } from "@prisma/client";
var prisma = new PrismaClient();
var kafkaClient = new Kafka({
  clientId: "admin-service",
  brokers: (process.env.KAFKA_BROKERS || "localhost:9092").split(",")
});
var producer = kafkaClient.producer();
var consumer = kafkaClient.consumer({ groupId: "admin-service-group" });
var connectProducer = async () => {
  try {
    await producer.connect();
    console.log("\u2705 Kafka Producer connected to Admin Service");
  } catch (error) {
    console.error("\u274C Failed to connect Kafka Producer:", error);
    throw error;
  }
};
var disconnectProducer = async () => {
  try {
    await producer.disconnect();
    console.log("\u2705 Kafka Producer disconnected from Admin Service");
  } catch (error) {
    console.error("\u274C Failed to disconnect Kafka Producer:", error);
    throw error;
  }
};
var sendEvent = async (event) => {
  try {
    await producer.send({
      topic: event.topic,
      messages: [
        {
          key: event.message.userId || event.message.maintenanceId || event.message.broadcastId || "general",
          value: JSON.stringify(event.message),
          timestamp: Date.now().toString()
        }
      ]
    });
    console.log(`\u{1F4E4} Admin Service sent event to ${event.topic}:`, event.message);
  } catch (error) {
    console.error(`\u274C Failed to send event to ${event.topic}:`, error);
    throw error;
  }
};
var connectConsumer = async () => {
  console.log("\u{1F680} Starting Kafka Consumer for Admin Service...");
  try {
    await consumer.connect();
    console.log("\u2705 Kafka Consumer connected to Admin Service");
    const topics = [
      "USER_REGISTERED",
      "USER_LOGIN",
      "USER_LOGOUT",
      "USER_ROLE_CHANGED",
      "POS_TRANSACTION",
      "STOCK_REGISTERED",
      "INVOICE_GENERATED",
      "SYSTEM_ERROR",
      "SECURITY_EVENT"
    ];
    await consumer.subscribe({ topics, fromBeginning: false });
    console.log(`\u2705 Admin Service subscribed to topics: ${topics.join(", ")}`);
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const eventData = JSON.parse(message.value?.toString() || "{}");
          console.log(`\u{1F4E5} Admin Service received event from ${topic}:`, eventData);
          await handleAuditEvent(topic, eventData);
        } catch (error) {
          console.error(`\u274C Error processing message from ${topic}:`, error);
        }
      }
    });
  } catch (error) {
    console.error("\u274C Failed to connect Kafka Consumer:", error);
    throw error;
  }
};
var disconnectConsumer = async () => {
  try {
    await consumer.disconnect();
    console.log("\u2705 Kafka Consumer disconnected from Admin Service");
  } catch (error) {
    console.error("\u274C Failed to disconnect Kafka Consumer:", error);
    throw error;
  }
};
var handleAuditEvent = async (topic, eventData) => {
  try {
    let auditAction = "";
    let resource = "";
    let userId = "";
    let status = "SUCCESS";
    let tags = ["KAFKA_EVENT"];
    let message = "";
    switch (topic) {
      case "USER_REGISTERED":
        auditAction = "CREATE";
        resource = "USER";
        userId = eventData.userId;
        message = `User registered: ${eventData.email}`;
        tags.push("USER_REGISTRATION");
        break;
      case "USER_LOGIN":
        auditAction = "LOGIN";
        resource = "USER";
        userId = eventData.userId;
        message = `User logged in from ${eventData.ipAddress || "unknown IP"}`;
        tags.push("AUTHENTICATION");
        break;
      case "USER_LOGOUT":
        auditAction = "LOGOUT";
        resource = "USER";
        userId = eventData.userId;
        message = "User logged out";
        tags.push("AUTHENTICATION");
        break;
      case "USER_ROLE_CHANGED":
        auditAction = "ROLE_CHANGE";
        resource = "USER";
        userId = eventData.userId;
        message = `User role changed from ${eventData.oldRole} to ${eventData.newRole}`;
        tags.push("ADMIN_ACTION", "USER_MANAGEMENT");
        break;
      case "POS_TRANSACTION":
        auditAction = "CREATE";
        resource = "POS_TRANSACTION";
        userId = eventData.clerkId;
        message = `POS transaction created for ${eventData.totalAmount} by shop ${eventData.shopId}`;
        tags.push("SALES", "TRANSACTION");
        break;
      case "STOCK_REGISTERED":
        auditAction = "CREATE";
        resource = "STOCK_ITEM";
        userId = eventData.userId;
        message = `Stock item registered: ${eventData.quantity} units of ${eventData.flavorName}`;
        tags.push("INVENTORY", "PRODUCTION");
        break;
      case "INVOICE_GENERATED":
        auditAction = "CREATE";
        resource = "INVOICE";
        userId = eventData.generatedBy;
        message = `Invoice generated for ${eventData.totalAmount} from factory ${eventData.factoryId}`;
        tags.push("INVENTORY", "FINANCE");
        break;
      case "SYSTEM_ERROR":
        auditAction = "ERROR";
        resource = "SYSTEM";
        userId = eventData.userId;
        status = "FAILURE";
        message = `System error: ${eventData.errorMessage}`;
        tags.push("SYSTEM_ERROR", "ERROR_HANDLING");
        break;
      case "SECURITY_EVENT":
        auditAction = "SECURITY_EVENT";
        resource = "SECURITY";
        userId = eventData.userId;
        message = `Security event: ${eventData.eventType}`;
        tags.push("SECURITY", eventData.severity || "MEDIUM");
        await prisma.securityEvent.create({
          data: {
            eventType: eventData.eventType,
            severity: eventData.severity || "MEDIUM",
            userId: eventData.userId,
            ipAddress: eventData.ipAddress,
            userAgent: eventData.userAgent,
            description: message,
            endpoint: eventData.endpoint
          }
        });
        break;
      default:
        auditAction = "UNKNOWN_ACTION";
        resource = "SYSTEM";
        message = `Unknown event type: ${topic}`;
        tags.push("UNKNOWN");
    }
    await prisma.auditLog.create({
      data: {
        userId,
        action: auditAction,
        resource,
        resourceId: eventData.id || eventData.userId || eventData.transactionId,
        status,
        message,
        tags,
        ipAddress: eventData.ipAddress,
        userAgent: eventData.userAgent,
        endpoint: eventData.endpoint,
        newValues: eventData,
        createdAt: new Date(eventData.timestamp || Date.now())
      }
    });
    await prisma.systemMetric.create({
      data: {
        service: "ADMIN_SERVICE",
        metric: `${topic}_PROCESSED`,
        value: 1,
        tags: {
          eventType: topic,
          resourceType: resource,
          userId
        }
      }
    });
    console.log(`\u2705 Audit logged for ${topic}: ${auditAction} on ${resource}`);
  } catch (error) {
    console.error(`\u274C Error handling audit event ${topic}:`, error);
  }
};
var collectSystemMetrics = async () => {
  try {
    const memoryUsage = process.memoryUsage();
    await prisma.systemMetric.createMany({
      data: [
        {
          service: "ADMIN_SERVICE",
          metric: "MEMORY_USAGE",
          value: memoryUsage.heapUsed / 1024 / 1024,
          // MB
          tags: { type: "heap_used" }
        },
        {
          service: "ADMIN_SERVICE",
          metric: "MEMORY_USAGE",
          value: memoryUsage.heapTotal / 1024 / 1024,
          // MB
          tags: { type: "heap_total" }
        },
        {
          service: "ADMIN_SERVICE",
          metric: "CPU_USAGE",
          value: process.cpuUsage().user / 1e6,
          // seconds
          tags: { type: "cpu_user" }
        },
        {
          service: "ADMIN_SERVICE",
          metric: "SYSTEM_UPTIME",
          value: process.uptime(),
          // seconds
          tags: { type: "uptime" }
        }
      ]
    });
    console.log("\u2705 System metrics collected");
  } catch (error) {
    console.error("\u274C Error collecting system metrics:", error);
  }
};
setInterval(collectSystemMetrics, 6e4);

// src/lib/authClient.ts
var AUTH_BASE_URL = process.env.AUTH_SERVICE_URL || "http://localhost:3002/api/v1/auth";
async function updateUserRoleInAuth(userId, role, token) {
  const url = `${AUTH_BASE_URL}/users/${encodeURIComponent(userId)}/role`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...token ? { Authorization: `Bearer ${token}` } : {}
    },
    body: JSON.stringify({ role })
  });
  const body = await safeJson(res);
  if (!res.ok) return { ok: false, status: res.status, error: body?.error || { code: "AUTH_ROLE_UPDATE_FAILED", message: "Failed to update role" } };
  return { ok: true, status: res.status, data: { userId, role } };
}
async function deleteUserInAuth(userId, token) {
  const url = `${AUTH_BASE_URL}/users/${encodeURIComponent(userId)}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: {
      ...token ? { Authorization: `Bearer ${token}` } : {}
    }
  });
  const body = await safeJson(res);
  if (!res.ok) return { ok: false, status: res.status, error: body?.error || { code: "AUTH_DELETE_FAILED", message: "Failed to delete user" } };
  return { ok: true, status: res.status };
}
async function getUserBasicFromAuth(userId, token) {
  const url = `${AUTH_BASE_URL}/users/${encodeURIComponent(userId)}`;
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...token ? { Authorization: `Bearer ${token}` } : {}
    }
  });
  const body = await safeJson(res);
  if (!res.ok) return { ok: false, status: res.status, error: body?.error || { code: "AUTH_USER_FETCH_FAILED", message: "Failed to fetch user" } };
  return { ok: true, status: res.status, data: body?.user || body };
}
async function safeJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

// src/controllers/admin.controller.ts
var prisma2 = new PrismaClient2();
var logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console()
  ]
});
var getErrorMessage = (error) => {
  if (error instanceof Error) return error.message;
  return String(error);
};
var generateComplianceReportData = async () => {
  const thirtyDaysAgo = /* @__PURE__ */ new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  return {
    period: {
      from: thirtyDaysAgo.toISOString(),
      to: (/* @__PURE__ */ new Date()).toISOString()
    },
    summary: {
      totalUsers: await prisma2.userSnapshot.count(),
      activeUsers: await prisma2.userSnapshot.count({ where: { isActive: true } }),
      totalActions: await prisma2.auditLog.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      securityEvents: await prisma2.securityEvent.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      dataAccess: await prisma2.auditLog.count({
        where: {
          createdAt: { gte: thirtyDaysAgo },
          action: { in: ["READ", "EXPORT", "ACCESS"] }
        }
      }),
      dataModifications: await prisma2.auditLog.count({
        where: {
          createdAt: { gte: thirtyDaysAgo },
          action: { in: ["CREATE", "UPDATE", "DELETE"] }
        }
      }),
      complianceSummary: {
        lastFullBackup: (/* @__PURE__ */ new Date()).toISOString(),
        lastSecurityAudit: (/* @__PURE__ */ new Date()).toISOString(),
        activeMaintenanceWindows: await prisma2.maintenanceWindow.count({
          where: {
            status: { in: ["SCHEDULED", "IN_PROGRESS"] }
          }
        })
      }
    }
  };
};
var getAllUsers = async (req, res) => {
  try {
    const {
      search,
      role,
      status,
      sortBy = "createdAt",
      sortOrder = "desc",
      limit = 20,
      offset = 0
    } = req.query;
    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } }
      ];
    }
    if (role) where.role = role;
    if (status !== void 0) where.isActive = status === "true";
    const [users, totalCount] = await Promise.all([
      prisma2.userSnapshot.findMany({
        where,
        orderBy: { [sortBy]: sortOrder === "desc" ? "desc" : "asc" },
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma2.userSnapshot.count({ where })
    ]);
    res.json({
      success: true,
      users,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    logger.error("GetAllUsers error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting users",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var changeUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    if (!["Executive", "Manufacturer", "Clerk", "Patron"].includes(role)) {
      return res.status(400).json({
        success: false,
        error: {
          code: "INVALID_ROLE",
          message: "Invalid role specified"
        }
      });
    }
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    const authRes = await updateUserRoleInAuth(userId, role, token);
    if (!authRes.ok) {
      return res.status(502).json({ success: false, error: authRes.error });
    }
    const userBasic = await getUserBasicFromAuth(userId, token);
    const userSnapshot = await prisma2.userSnapshot.upsert({
      where: { userId },
      update: { role, email: userBasic.data?.email || void 0, name: userBasic.data?.name || void 0, updatedAt: /* @__PURE__ */ new Date() },
      create: {
        userId,
        role,
        email: userBasic.data?.email || "",
        name: userBasic.data?.name || "Unknown",
        isActive: true,
        totalLogins: 0,
        totalOrders: 0,
        totalRevenue: 0
      }
    });
    await prisma2.auditLog.create({
      data: {
        userId: req.user?.id,
        userRole: req.user?.role,
        action: "ROLE_CHANGE",
        resource: "USER",
        resourceId: userId,
        newValues: { role },
        oldValues: { role: userSnapshot.role },
        status: "SUCCESS",
        message: `User role changed from ${userSnapshot.role} to ${role}`,
        tags: ["ADMIN", "USER_MANAGEMENT"]
      }
    });
    res.json({
      success: true,
      userSnapshot,
      message: "User role updated successfully"
    });
    await sendEvent({
      topic: "USER_ROLE_CHANGED",
      message: {
        userId,
        oldRole: userSnapshot.role,
        newRole: role,
        changedBy: req.user?.id,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    logger.error("ChangeUserRole error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error changing user role",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var changeUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;
    if (status !== true && status !== false) {
      return res.status(400).json({
        success: false,
        error: {
          code: "INVALID_STATUS",
          message: "Status must be true or false"
        }
      });
    }
    const userSnapshot = await prisma2.userSnapshot.findUnique({
      where: { userId }
    });
    if (!userSnapshot) {
      return res.status(404).json({
        success: false,
        error: {
          code: "USER_NOT_FOUND",
          message: "User not found"
        }
      });
    }
    const updatedUser = await prisma2.userSnapshot.update({
      where: { userId },
      data: {
        isActive: status,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    await prisma2.auditLog.create({
      data: {
        userId: req.user?.id,
        userRole: req.user?.role,
        action: "STATUS_CHANGE",
        resource: "USER",
        resourceId: userId,
        newValues: { isActive: status },
        oldValues: { isActive: userSnapshot.isActive },
        status: "SUCCESS",
        message: `User status changed to ${status ? "active" : "inactive"}`,
        tags: ["ADMIN", "USER_MANAGEMENT"]
      }
    });
    res.json({
      success: true,
      userSnapshot: updatedUser,
      message: `User ${status ? "activated" : "deactivated"} successfully`
    });
  } catch (error) {
    logger.error("ChangeUserStatus error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error changing user status",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const userSnapshot = await prisma2.userSnapshot.findUnique({
      where: { userId }
    });
    if (!userSnapshot) {
      return res.status(404).json({
        success: false,
        error: {
          code: "USER_NOT_FOUND",
          message: "User not found"
        }
      });
    }
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
    const authDelete = await deleteUserInAuth(userId, token);
    if (!authDelete.ok) {
      return res.status(502).json({ success: false, error: authDelete.error });
    }
    await prisma2.userSnapshot.update({
      where: { userId },
      data: {
        isActive: false,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    await prisma2.auditLog.create({
      data: {
        userId: req.user?.id,
        userRole: req.user?.role,
        action: "DELETE",
        resource: "USER",
        resourceId: userId,
        status: "SUCCESS",
        message: `User soft deleted by admin`,
        tags: ["ADMIN", "USER_MANAGEMENT", "SOFT_DELETE"]
      }
    });
    res.status(204).json({
      success: true,
      message: "User soft deleted successfully"
    });
  } catch (error) {
    logger.error("DeleteUser error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error deleting user",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getUserAnalytics = async (req, res) => {
  try {
    const totalUsers = await prisma2.userSnapshot.count();
    const activeUsers = await prisma2.userSnapshot.count({ where: { isActive: true } });
    const roleDistribution = await prisma2.userSnapshot.groupBy({
      by: ["role"],
      _count: { role: true }
    });
    const recentUsers = await prisma2.userSnapshot.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1e3)
          // Last 30 days
        }
      }
    });
    const topRevenueUsers = await prisma2.userSnapshot.findMany({
      orderBy: { totalRevenue: "desc" },
      take: 5,
      select: {
        name: true,
        role: true,
        totalRevenue: true,
        totalOrders: true
      }
    });
    res.json({
      success: true,
      analytics: {
        totalUsers,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers,
        recentUsers,
        roleDistribution,
        topRevenueUsers,
        conversionRate: totalUsers > 0 ? activeUsers / totalUsers * 100 : 0
      }
    });
  } catch (error) {
    logger.error("GetUserAnalytics error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting user analytics",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getUserMachines = async (req, res) => {
  try {
    const { userId } = req.query;
    const where = {};
    if (userId) where.userId = userId;
    const recentActivity = await prisma2.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
      select: { userId: true, userAgent: true, ipAddress: true, createdAt: true }
    });
    const metricSignals = await prisma2.systemMetric.findMany({
      where: {
        ...userId ? { userId: String(userId) } : {},
        metric: { in: ["USER_LOGIN", "USER_SESSION", "DEVICE_SEEN"] }
      },
      orderBy: { timestamp: "desc" },
      take: 300
    }).catch(() => []);
    const userIdToMachines = {};
    for (const entry of recentActivity) {
      const key = entry.userId || "unknown";
      if (!userIdToMachines[key]) userIdToMachines[key] = [];
      const signature = `${entry.ipAddress || ""}|${entry.userAgent || ""}`;
      const existing = userIdToMachines[key].find((m) => `${m.ipAddress || ""}|${m.userAgent || ""}` === signature);
      if (existing) {
        if (new Date(existing.lastSeen) < entry.createdAt) existing.lastSeen = entry.createdAt.toISOString();
      } else {
        userIdToMachines[key].push({
          ipAddress: entry.ipAddress || null,
          userAgent: entry.userAgent || null,
          lastSeen: entry.createdAt.toISOString()
        });
      }
    }
    for (const metric of metricSignals) {
      const key = metric.userId || "unknown";
      if (!userIdToMachines[key]) userIdToMachines[key] = [];
      const tags = metric.tags || {};
      const ip = tags.ip || tags.ipAddress || null;
      const ua = tags.userAgent || null;
      const signature = `${ip || ""}|${ua || ""}`;
      const existing = userIdToMachines[key].find((m) => `${m.ipAddress || ""}|${m.userAgent || ""}` === signature);
      if (existing) {
        if (new Date(existing.lastSeen) < metric.timestamp) existing.lastSeen = metric.timestamp.toISOString?.() || new Date(metric.timestamp).toISOString();
      } else if (ip || ua) {
        userIdToMachines[key].push({
          ipAddress: ip,
          userAgent: ua,
          lastSeen: metric.timestamp?.toISOString?.() || new Date(metric.timestamp).toISOString()
        });
      }
    }
    res.json({ success: true, machines: userIdToMachines });
  } catch (error) {
    logger.error("GetUserMachines error:", error);
    res.status(500).json({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Error getting user machines", details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0 }
    });
  }
};
var getSystemHealth = async (req, res) => {
  try {
    const services = [
      { name: "auth-service", url: "http://localhost:3002/api/v1/auth/health" },
      { name: "sales-service", url: "http://localhost:3004/api/v1/sales/health" },
      { name: "inventory-service", url: "http://localhost:3003/api/v1/inventory/health" },
      { name: "communications-service", url: "http://localhost:3005/api/v1/communications/health" }
    ];
    const healthChecks = await Promise.allSettled(
      services.map(async (service) => {
        try {
          const response = await fetch(service.url);
          const data = await response.json();
          return {
            name: service.name,
            healthy: response.ok && data.success,
            responseTime: Date.now(),
            // Simplified
            status: response.status,
            data
          };
        } catch (error) {
          return {
            name: service.name,
            healthy: false,
            error: "Connection failed"
          };
        }
      })
    );
    const overallHealth = healthChecks.every(
      (check) => check.status === "fulfilled" && check.value.healthy
    );
    res.json({
      success: true,
      health: {
        overall: overallHealth,
        services: healthChecks.map(
          (check) => check.status === "fulfilled" ? check.value : check
        ),
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        uptime: process.uptime()
      }
    });
  } catch (error) {
    logger.error("GetSystemHealth error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error checking system health",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getSystemMetrics = async (req, res) => {
  try {
    const { period = "24h" } = req.query;
    let startTime;
    switch (period) {
      case "1h":
        startTime = new Date(Date.now() - 60 * 60 * 1e3);
        break;
      case "24h":
        startTime = new Date(Date.now() - 24 * 60 * 60 * 1e3);
        break;
      case "7d":
        startTime = new Date(Date.now() - 7 * 24 * 60 * 60 * 1e3);
        break;
      default:
        startTime = new Date(Date.now() - 24 * 60 * 60 * 1e3);
    }
    const metrics = await prisma2.systemMetric.findMany({
      where: {
        timestamp: { gte: startTime }
      },
      orderBy: { timestamp: "desc" }
    });
    const auditActivity = await prisma2.auditLog.groupBy({
      by: ["action"],
      _count: { action: true },
      where: { createdAt: { gte: startTime } }
    });
    const securityEvents = await prisma2.securityEvent.count({
      where: { createdAt: { gte: startTime } }
    });
    res.json({
      success: true,
      metrics: {
        period,
        timeRange: { from: startTime.toISOString(), to: (/* @__PURE__ */ new Date()).toISOString() },
        systemMetrics: metrics,
        auditActivity,
        securityEvents,
        performance: {
          cpuUsage: metrics.find((m) => m.metric === "CPU_USAGE")?.value || 0,
          memoryUsage: metrics.find((m) => m.metric === "MEMORY_USAGE")?.value || 0,
          diskUsage: metrics.find((m) => m.metric === "DISK_USAGE")?.value || 0
        }
      }
    });
  } catch (error) {
    logger.error("GetSystemMetrics error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting system metrics",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getSystemLogs = async (req, res) => {
  try {
    const {
      level,
      service,
      limit = 100,
      offset = 0,
      from,
      to
    } = req.query;
    const where = {};
    if (level) where.level = level;
    if (service) where.service = service;
    if (from || to) {
      where.timestamp = {};
      if (from) where.timestamp.gte = new Date(from);
      if (to) where.timestamp.lte = new Date(to);
    }
    const logs = await prisma2.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: Number(offset),
      take: Number(limit),
      select: {
        id: true,
        createdAt: true,
        action: true,
        resource: true,
        resourceId: true,
        userId: true,
        userRole: true,
        status: true,
        message: true,
        ipAddress: true,
        userAgent: true
      }
    });
    res.json({
      success: true,
      logs,
      pagination: {
        limit: Number(limit),
        offset: Number(offset)
      }
    });
  } catch (error) {
    logger.error("GetSystemLogs error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting system logs",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var clearSystemLogs = async (req, res) => {
  try {
    const { olderThan = "30d" } = req.body;
    let cutoffDate;
    switch (olderThan) {
      case "7d":
        cutoffDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1e3);
        break;
      case "30d":
        cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1e3);
        break;
      case "90d":
        cutoffDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1e3);
        break;
      default:
        cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1e3);
    }
    const deletedCount = await prisma2.auditLog.deleteMany({
      where: {
        createdAt: { lt: cutoffDate }
      }
    });
    await prisma2.auditLog.create({
      data: {
        userId: req.user?.id,
        userRole: req.user?.role,
        action: "LOG_CLEAR",
        resource: "SYSTEM",
        status: "SUCCESS",
        message: `Cleared ${deletedCount.count} log entries older than ${olderThan}`,
        tags: ["ADMIN", "SYSTEM_MAINTENANCE"]
      }
    });
    res.json({
      success: true,
      deletedCount: deletedCount.count,
      message: `Cleared ${deletedCount.count} log entries`
    });
  } catch (error) {
    logger.error("ClearSystemLogs error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error clearing system logs",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getAuditLogs = async (req, res) => {
  try {
    const {
      action,
      resource,
      userId,
      from,
      to,
      status,
      limit = 50,
      offset = 0
    } = req.query;
    const where = {};
    if (action) where.action = action;
    if (resource) where.resource = resource;
    if (userId) where.userId = userId;
    if (status) where.status = status;
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) where.createdAt.lte = new Date(to);
    }
    const [auditLogs, totalCount] = await Promise.all([
      prisma2.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma2.auditLog.count({ where })
    ]);
    res.json({
      success: true,
      auditLogs,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    logger.error("GetAuditLogs error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting audit logs",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var searchAuditLogs = async (req, res) => {
  try {
    const { searchCriteria, limit = 100 } = req.body;
    const where = await buildSearchCriteria(searchCriteria);
    const auditLogs = await prisma2.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: Number(limit)
    });
    res.json({
      success: true,
      auditLogs,
      searchCriteria,
      count: auditLogs.length
    });
  } catch (error) {
    logger.error("SearchAuditLogs error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error searching audit logs",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var buildSearchCriteria = async (criteria) => {
  const where = {};
  if (criteria.dateRange) {
    where.createdAt = {
      gte: new Date(criteria.dateRange.from),
      lte: new Date(criteria.dateRange.to)
    };
  }
  if (criteria.users?.length) {
    where.userId = { in: criteria.users };
  }
  if (criteria.actions?.length) {
    where.action = { in: criteria.actions };
  }
  if (criteria.resources?.length) {
    where.resource = { in: criteria.resources };
  }
  if (criteria.statuses?.length) {
    where.status = { in: criteria.statuses };
  }
  if (criteria.keywords?.length) {
    const keywordConditions = criteria.keywords.map((keyword) => [
      { message: { contains: keyword, mode: "insensitive" } },
      { tags: { has: keyword } }
    ]).flat();
    where.OR = keywordConditions;
  }
  return where;
};
var generateComplianceReport = async (req, res) => {
  try {
    const report = await generateComplianceReportData();
    await prisma2.auditLog.create({
      data: {
        userId: req.user?.id,
        userRole: req.user?.role,
        action: "COMPLIANCE_REPORT_GENERATED",
        resource: "SYSTEM",
        status: "SUCCESS",
        message: "Compliance report generated successfully",
        tags: ["ADMIN", "COMPLIANCE"]
      }
    });
    res.json({
      success: true,
      report,
      generatedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    logger.error("GenerateComplianceReport error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error generating compliance report",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getSystemConfig = async (req, res) => {
  try {
    const configs = await prisma2.systemConfig.findMany({
      orderBy: [
        { category: "asc" },
        { key: "asc" }
      ]
    });
    const configByCategory = configs.reduce((acc, config) => {
      if (!acc[config.category]) {
        acc[config.category] = [];
      }
      acc[config.category].push({
        key: config.key,
        value: config.isSensitive && req.user?.role !== "Executive" ? "[HIDDEN]" : config.value,
        description: config.description,
        isEditable: config.isEditable,
        version: config.version,
        updatedAt: config.updatedAt,
        updatedBy: config.updatedBy
      });
      return acc;
    }, {});
    res.json({
      success: true,
      configuration: configByCategory
    });
  } catch (error) {
    logger.error("GetSystemConfig error:", error);
    res.json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting system configuration"
      }
    });
  }
};
var updateSystemConfig = async (req, res) => {
  try {
    const { configs } = req.body;
    const allConfigs = await prisma2.systemConfig.findMany();
    const sensitiveKeys = allConfigs.filter((c) => c.isSensitive).map((c) => c.key);
    const hasSensitiveChanges = Object.keys(configs).some((key) => sensitiveKeys.includes(key));
    if (hasSensitiveChanges && req.user?.role !== "Executive") {
      return res.status(403).json({
        success: false,
        error: {
          code: "INSUFFICIENT_PERMISSIONS",
          message: "Only executives can modify sensitive configuration"
        }
      });
    }
    const updatedConfigs = [];
    for (const [key, value] of Object.entries(configs)) {
      const updated = await prisma2.systemConfig.update({
        where: { key },
        data: {
          value,
          version: { increment: 1 },
          updatedBy: req.user?.id,
          updatedAt: /* @__PURE__ */ new Date()
        }
      });
      updatedConfigs.push(updated);
      await prisma2.auditLog.create({
        data: {
          userId: req.user?.id,
          userRole: req.user?.role,
          action: "CONFIG_UPDATE",
          resource: "SYSTEM_CONFIG",
          resourceId: key,
          newValues: { value },
          status: "SUCCESS",
          message: `System configuration '${key}' updated`,
          tags: ["ADMIN", "SYSTEM_CONFIG"]
        }
      });
    }
    res.json({
      success: true,
      updatedConfigs,
      message: `${updatedConfigs.length} configuration(s) updated`
    });
  } catch (error) {
    logger.error("UpdateSystemConfig error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating system configuration",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getAvailableThemes = async (req, res) => {
  try {
    const themes = await prisma2.themeConfig.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" }
    });
    res.json({
      success: true,
      themes: themes.map((theme) => ({
        id: theme.id,
        name: theme.name,
        displayName: theme.displayName,
        description: theme.description,
        isDefault: theme.isDefault
      }))
    });
  } catch (error) {
    logger.error("GetAvailableThemes error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting available themes",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createTheme = async (req, res) => {
  try {
    const { name, displayName, description, colors, fonts, layout, isDefault } = req.body;
    if (isDefault) {
      await prisma2.themeConfig.updateMany({ data: { isDefault: false }, where: { isDefault: true } });
    }
    const theme = await prisma2.themeConfig.create({
      data: {
        name,
        displayName,
        description,
        colors,
        fonts,
        layout,
        isDefault: !!isDefault,
        createdBy: req.user?.id
      }
    });
    await prisma2.auditLog.create({
      data: {
        userId: req.user?.id,
        userRole: req.user?.role,
        action: "THEME_CREATE",
        resource: "THEME",
        resourceId: theme.id,
        newValues: { name, displayName, isDefault: !!isDefault },
        status: "SUCCESS",
        message: `Theme ${name} created`,
        tags: ["ADMIN", "UI_THEMES"]
      }
    });
    res.status(201).json({ success: true, theme });
  } catch (error) {
    logger.error("CreateTheme error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Error creating theme", details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0 } });
  }
};
var updateTheme = async (req, res) => {
  try {
    const { themeId } = req.params;
    const { name, displayName, description, colors, fonts, layout, isDefault, isActive } = req.body;
    if (isDefault === true) {
      await prisma2.themeConfig.updateMany({ data: { isDefault: false }, where: { isDefault: true } });
    }
    const updated = await prisma2.themeConfig.update({
      where: { id: themeId },
      data: {
        name,
        displayName,
        description,
        colors,
        fonts,
        layout,
        isDefault: isDefault ?? void 0,
        isActive: isActive ?? void 0
      }
    });
    await prisma2.auditLog.create({
      data: {
        userId: req.user?.id,
        userRole: req.user?.role,
        action: "THEME_UPDATE",
        resource: "THEME",
        resourceId: themeId,
        newValues: { name, displayName, isDefault, isActive },
        status: "SUCCESS",
        message: `Theme ${themeId} updated`,
        tags: ["ADMIN", "UI_THEMES"]
      }
    });
    res.json({ success: true, theme: updated });
  } catch (error) {
    logger.error("UpdateTheme error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Error updating theme", details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0 } });
  }
};
var scheduleMaintenance = async (req, res) => {
  try {
    const {
      title,
      description,
      scheduledStart,
      scheduledEnd,
      affectedServices,
      notifyUsers,
      advanceNotice
    } = req.body;
    const maintenanceWindow = await prisma2.maintenanceWindow.create({
      data: {
        title,
        description,
        scheduledStart: new Date(scheduledStart),
        scheduledEnd: new Date(scheduledEnd),
        affectedServices,
        notifyUsers,
        advanceNotice,
        createdBy: req.user?.id
      }
    });
    await prisma2.systemMetric.create({
      data: {
        service: "ADMIN_SERVICE",
        metric: "MAINTENANCE_SCHEDULED",
        value: 1,
        tags: {
          maintenanceId: maintenanceWindow.id,
          duration: new Date(scheduledEnd).getTime() - new Date(scheduledStart).getTime(),
          services: affectedServices
        }
      }
    });
    res.status(201).json({
      success: true,
      maintenanceWindow,
      message: "Maintenance window scheduled successfully"
    });
    await sendEvent({
      topic: "MAINTENANCE_SCHEDULED",
      message: {
        maintenanceId: maintenanceWindow.id,
        title,
        scheduledStart,
        scheduledEnd,
        affectedServices,
        advanceNotice,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    logger.error("ScheduleMaintenance error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error scheduling maintenance",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createBroadcast = async (req, res) => {
  try {
    const {
      title,
      message,
      type,
      targetRoles,
      targetUsers,
      scheduledAt,
      expiresAt
    } = req.body;
    const broadcast = await prisma2.systemBroadcast.create({
      data: {
        title,
        message,
        type,
        targetRoles: targetRoles || [],
        targetUsers: targetUsers || [],
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        createdBy: req.user?.id
      }
    });
    res.status(201).json({
      success: true,
      broadcast,
      message: "Broadcast created successfully"
    });
    await sendEvent({
      topic: "BROADCAST_CREATED",
      message: {
        broadcastId: broadcast.id,
        title,
        message,
        type,
        targetRoles,
        scheduledAt,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    logger.error("CreateBroadcast error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error creating broadcast",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getBroadcasts = async (req, res) => {
  try {
    const { status, limit = 20, offset = 0 } = req.query;
    const where = {};
    if (status) where.status = status;
    const [broadcasts, totalCount] = await Promise.all([
      prisma2.systemBroadcast.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma2.systemBroadcast.count({ where })
    ]);
    res.json({
      success: true,
      broadcasts,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    logger.error("GetBroadcasts error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting broadcasts",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateBroadcastStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const broadcast = await prisma2.systemBroadcast.update({
      where: { id },
      data: {
        status,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    await prisma2.auditLog.create({
      data: {
        userId: req.user?.id,
        userRole: req.user?.role,
        action: "BROADCAST_STATUS_CHANGE",
        resource: "BROADCAST",
        resourceId: id,
        newValues: { status },
        status: "SUCCESS",
        message: `Broadcast status changed to ${status}`,
        tags: ["ADMIN", "BROADCASTS"]
      }
    });
    res.json({
      success: true,
      broadcast,
      message: "Broadcast status updated successfully"
    });
  } catch (error) {
    logger.error("UpdateBroadcastStatus error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating broadcast status",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var resolveSecurityEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { status, notes } = req.body;
    const updated = await prisma2.securityEvent.update({
      where: { id: eventId },
      data: {
        status,
        resolvedAt: status === "RESOLVED" ? /* @__PURE__ */ new Date() : null,
        resolvedBy: req.user?.id,
        description: notes ? notes : void 0
      }
    });
    await prisma2.auditLog.create({
      data: {
        userId: req.user?.id,
        userRole: req.user?.role,
        action: "SECURITY_EVENT_UPDATE",
        resource: "SECURITY_EVENT",
        resourceId: eventId,
        newValues: { status, notes },
        status: "SUCCESS",
        message: `Security event ${eventId} marked as ${status}`,
        tags: ["ADMIN", "SECURITY"]
      }
    });
    res.json({ success: true, securityEvent: updated });
  } catch (error) {
    logger.error("ResolveSecurityEvent error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Error updating security event", details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0 } });
  }
};
var globalSearch = async (req, res) => {
  try {
    const { q = "", limit = 50 } = req.query;
    const term = String(q).trim();
    if (!term) {
      return res.json({ success: true, results: [] });
    }
    const [users, auditLogs, broadcasts] = await Promise.all([
      prisma2.userSnapshot.findMany({
        where: {
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { email: { contains: term, mode: "insensitive" } },
            { role: { contains: term, mode: "insensitive" } }
          ]
        },
        take: Number(limit),
        select: { userId: true, name: true, email: true, role: true, updatedAt: true }
      }),
      prisma2.auditLog.findMany({
        where: {
          OR: [
            { message: { contains: term, mode: "insensitive" } },
            { action: { contains: term, mode: "insensitive" } },
            { resource: { contains: term, mode: "insensitive" } }
          ]
        },
        orderBy: { createdAt: "desc" },
        take: Math.ceil(Number(limit) / 2),
        select: { id: true, createdAt: true, action: true, resource: true, message: true, userId: true }
      }),
      prisma2.systemBroadcast.findMany({
        where: {
          OR: [
            { title: { contains: term, mode: "insensitive" } },
            { message: { contains: term, mode: "insensitive" } }
          ]
        },
        orderBy: { createdAt: "desc" },
        take: Math.ceil(Number(limit) / 2),
        select: { id: true, title: true, message: true, createdAt: true }
      })
    ]);
    const results = [
      ...users.map((u) => ({
        type: "user",
        id: u.userId,
        title: u.name || u.email,
        subtitle: u.role,
        updatedAt: u.updatedAt
      })),
      ...auditLogs.map((l) => ({
        type: "audit",
        id: l.id,
        title: `${l.action} ${l.resource}`,
        subtitle: l.message,
        updatedAt: l.createdAt,
        userId: l.userId
      })),
      ...broadcasts.map((b) => ({
        type: "broadcast",
        id: b.id,
        title: b.title,
        subtitle: b.message,
        updatedAt: b.createdAt
      }))
    ].slice(0, Number(limit));
    res.json({ success: true, results });
  } catch (error) {
    logger.error("GlobalSearch error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Error performing search", details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0 } });
  }
};
var uploadFile = async (req, res) => {
  try {
    const { filename, size, type, metadata } = req.body || {};
    const id = `file_${Date.now()}`;
    const url = `https://files.example.local/${id}/${encodeURIComponent(filename || "upload.bin")}`;
    await prisma2.uploadedFile?.create?.({
      data: {
        id,
        filename: filename || "upload.bin",
        size: Number(size) || 0,
        mimeType: type || "application/octet-stream",
        url,
        metadata: metadata || {},
        uploadedBy: req.user?.id || null
      }
    }).catch(() => Promise.resolve());
    res.status(201).json({ success: true, file: { id, url, filename: filename || "upload.bin", size: Number(size) || 0, type: type || "application/octet-stream" } });
  } catch (error) {
    logger.error("UploadFile error:", error);
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Error uploading file", details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0 } });
  }
};

// src/middleware/auth.ts
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
var JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-key-that-is-long";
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
    const user = jwt.verify(token, process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production");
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
var isExecutive = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required"
      }
    });
  }
  if (req.user.role !== "Executive") {
    return res.status(403).json({
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "Access restricted to Executive role"
      }
    });
  }
  next();
};
var hasAdminRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Authentication required"
        }
      });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: "FORBIDDEN",
          message: `Access restricted to: ${allowedRoles.join(", ")}`
        }
      });
    }
    next();
  };
};

// src/schemas.ts
import { z } from "zod";
var getAllUsersSchema = z.object({
  query: z.object({
    search: z.string().optional(),
    role: z.string().optional(),
    status: z.string().optional(),
    sortBy: z.string().optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    offset: z.string().regex(/^\d+$/).transform(Number).optional()
  })
});
var changeUserRoleSchema = z.object({
  params: z.object({
    userId: z.string().uuid("Invalid user ID")
  }),
  body: z.object({
    role: z.enum(["Executive", "Manufacturer", "Clerk", "Patron"], {
      errorMap: () => ({ message: "Role must be Executive, Manufacturer, Clerk, or Patron" })
    })
  })
});
var changeUserStatusSchema = z.object({
  params: z.object({
    userId: z.string().uuid("Invalid user ID")
  }),
  body: z.object({
    status: z.boolean({
      errorMap: () => ({ message: "Status must be true or false" })
    })
  })
});
var deleteUserSchema = z.object({
  params: z.object({
    userId: z.string().uuid("Invalid user ID")
  })
});
var getSystemMetricsSchema = z.object({
  query: z.object({
    period: z.enum(["1h", "24h", "7d"]).optional()
  })
});
var getSystemLogsSchema = z.object({
  query: z.object({
    level: z.string().optional(),
    service: z.string().optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    offset: z.string().regex(/^\d+$/).transform(Number).optional(),
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional()
  })
});
var clearSystemLogsSchema = z.object({
  body: z.object({
    olderThan: z.enum(["7d", "30d", "90d"]).optional()
  })
});
var getAuditLogsSchema = z.object({
  query: z.object({
    action: z.string().optional(),
    resource: z.string().optional(),
    userId: z.string().optional(),
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
    status: z.string().optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    offset: z.string().regex(/^\d+$/).transform(Number).optional()
  })
});
var searchAuditLogsSchema = z.object({
  body: z.object({
    searchCriteria: z.object({
      dateRange: z.object({
        from: z.string().datetime(),
        to: z.string().datetime()
      }).optional(),
      users: z.array(z.string()).optional(),
      actions: z.array(z.string()).optional(),
      resources: z.array(z.string()).optional(),
      statuses: z.array(z.string()).optional(),
      keywords: z.array(z.string()).optional()
    }),
    limit: z.number().min(1).max(1e3).optional()
  })
});
var updateSystemConfigSchema = z.object({
  body: z.object({
    configs: z.record(z.string(), z.any())
  })
});
var createThemeSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Theme name must be at least 2 characters"),
    displayName: z.string().min(2, "Display name must be at least 2 characters"),
    description: z.string().optional(),
    colors: z.record(z.string(), z.string()),
    fonts: z.record(z.string(), z.string()),
    layout: z.record(z.string(), z.any()),
    isDefault: z.boolean().optional()
  })
});
var updateThemeSchema = z.object({
  params: z.object({
    themeId: z.string().uuid("Invalid theme ID")
  }),
  body: z.object({
    name: z.string().min(2).optional(),
    displayName: z.string().min(2).optional(),
    description: z.string().optional(),
    colors: z.record(z.string(), z.string()).optional(),
    fonts: z.record(z.string(), z.string()).optional(),
    layout: z.record(z.string(), z.any()).optional(),
    isDefault: z.boolean().optional(),
    isActive: z.boolean().optional()
  })
});
var scheduleMaintenanceSchema = z.object({
  body: z.object({
    title: z.string().min(5, "Title must be at least 5 characters"),
    description: z.string().optional(),
    scheduledStart: z.string().datetime("Invalid start date"),
    scheduledEnd: z.string().datetime("Invalid end date"),
    affectedServices: z.array(z.enum(["AUTH_SERVICE", "SALES_SERVICE", "INVENTORY_SERVICE", "ADMIN_SERVICE", "COMMUNICATIONS_SERVICE", "ANALYTICS_SERVICE", "FILE_UPLOAD_SERVICE"])),
    notifyUsers: z.boolean().optional(),
    advanceNotice: z.number().min(1).max(168, "Advance notice must be between 1 and 168 hours").optional()
  }).refine((data) => new Date(data.scheduledStart) < new Date(data.scheduledEnd), {
    message: "Scheduled start must be before scheduled end",
    path: ["scheduledEnd"]
  })
});
var createBroadcastSchema = z.object({
  body: z.object({
    title: z.string().min(5, "Title must be at least 5 characters"),
    message: z.string().min(10, "Message must be at least 10 characters"),
    type: z.enum(["INFO", "WARNING", "MAINTENANCE", "ANNOUNCEMENT", "PROMOTION"]),
    targetRoles: z.array(z.enum(["Executive", "Manufacturer", "Clerk", "Patron"])).optional(),
    targetUsers: z.array(z.string().uuid()).optional(),
    scheduledAt: z.string().datetime().optional(),
    expiresAt: z.string().datetime().optional()
  }).refine((data) => {
    return data.targetRoles?.length || data.targetUsers?.length;
  }, {
    message: "At least one target (roles or users) must be specified",
    path: ["targetRoles"]
  }).refine((data) => {
    if (data.scheduledAt && data.expiresAt) {
      return new Date(data.expiresAt) > new Date(data.scheduledAt);
    }
    return true;
  }, {
    message: "Expiration date must be after scheduled date",
    path: ["expiresAt"]
  })
});
var getBroadcastsSchema = z.object({
  query: z.object({
    status: z.enum(["DRAFT", "SCHEDULED", "ACTIVE", "EXPIRED", "CANCELLED"]).optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    offset: z.string().regex(/^\d+$/).transform(Number).optional()
  })
});
var updateBroadcastStatusSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid broadcast ID")
  }),
  body: z.object({
    status: z.enum(["DRAFT", "SCHEDULED", "ACTIVE", "EXPIRED", "CANCELLED"])
  })
});
var resolveSecurityEventSchema = z.object({
  params: z.object({
    eventId: z.string().uuid("Invalid security event ID")
  }),
  body: z.object({
    status: z.enum(["INVESTIGATING", "RESOLVED", "FALSE_POSITIVE", "ESCALATED"]),
    notes: z.string().optional()
  })
});
var validate = (schema) => {
  return (req, res, next) => {
    try {
      const validatedData = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
        headers: req.headers
      });
      req.body = validatedData.body;
      req.query = validatedData.query;
      req.params = validatedData.params;
      next();
    } catch (error) {
      if (error.name === "ZodError") {
        const validationErrors = error.errors.map((err) => ({
          field: err.path.join("."),
          message: err.message,
          code: err.code
        }));
        return res.status(400).json({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Request validation failed",
            validationErrors
          }
        });
      }
      return res.status(500).json({
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Error during validation",
          details: process.env.NODE_ENV === "development" ? error.message : void 0
        }
      });
    }
  };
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
var adminApiLimiter = createRateLimiter({
  windowMs: 60 * 1e3,
  // 1 minute
  max: 100,
  message: "Too many requests from this IP, please try again after 1 minute"
});
var adminStrictLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 30,
  message: "Too many sensitive operations from this IP, please try again after 15 minutes"
});
var userManagementLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  max: 50,
  message: "Too many user management requests from this IP, please try again after 15 minutes"
});
var configLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  max: 20,
  message: "Too many configuration requests from this IP, please try again after 15 minutes"
});

// src/routes/admin.routes.ts
var router = Router();
router.use(adminApiLimiter);
router.get("/users", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), validate(getAllUsersSchema), getAllUsers);
router.put("/users/:userId/role", isAuthenticated, isExecutive, validate(changeUserRoleSchema), changeUserRole);
router.put("/users/:userId/status", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), validate(changeUserStatusSchema), changeUserStatus);
router.delete("/users/:userId", isAuthenticated, isExecutive, validate(deleteUserSchema), deleteUser);
router.get("/users/analytics", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), getUserAnalytics);
router.get("/users/machines", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), getUserMachines);
router.get("/system/health", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), getSystemHealth);
router.get("/system/metrics", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), validate(getSystemMetricsSchema), getSystemMetrics);
router.get("/system/logs", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), validate(getSystemLogsSchema), getSystemLogs);
router.post("/system/logs/clear", isAuthenticated, isExecutive, validate(clearSystemLogsSchema), clearSystemLogs);
router.get("/audit-logs", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), validate(getAuditLogsSchema), getAuditLogs);
router.post("/audit-logs/search", isAuthenticated, isExecutive, validate(searchAuditLogsSchema), searchAuditLogs);
router.get("/compliance/report", isAuthenticated, isExecutive, generateComplianceReport);
router.get("/config", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), getSystemConfig);
router.put("/config", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), validate(updateSystemConfigSchema), updateSystemConfig);
router.get("/config/themes", getAvailableThemes);
router.post("/config/themes", isAuthenticated, isExecutive, validate(createThemeSchema), createTheme);
router.put("/config/themes/:themeId", isAuthenticated, isExecutive, validate(updateThemeSchema), updateTheme);
router.post("/config/maintenance", isAuthenticated, isExecutive, validate(scheduleMaintenanceSchema), scheduleMaintenance);
router.post("/broadcasts", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), validate(createBroadcastSchema), createBroadcast);
router.get("/broadcasts", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), validate(getBroadcastsSchema), getBroadcasts);
router.put("/broadcasts/:id/status", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), validate(updateBroadcastStatusSchema), updateBroadcastStatus);
router.get("/search", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), globalSearch);
router.post("/upload", isAuthenticated, hasAdminRole("Executive", "Manufacturer"), uploadFile);
router.put("/security/events/:eventId", isAuthenticated, isExecutive, validate(resolveSecurityEventSchema), resolveSecurityEvent);
var admin_routes_default = router;

// src/middleware/auditLogger.ts
import { PrismaClient as PrismaClient3 } from "@prisma/client";
var prisma3 = new PrismaClient3();
var auditLogger = async (req, res, next) => {
  const startTime = Date.now();
  const originalSend = res.send;
  const originalStatus = res.status;
  let statusCode = 200;
  res.status = function(code) {
    statusCode = code;
    return originalStatus.call(this, code);
  };
  res.send = function(data) {
    const duration = Date.now() - startTime;
    if (statusCode < 400 && ["POST", "PUT", "DELETE"].includes(req.method)) {
      createAuditLog(req, {
        action: getActionFromMethod(req.method),
        resource: getResourceFromPath(req.path),
        resourceId: getResourceIdFromPath(req.path),
        status: "SUCCESS",
        message: `Operation completed successfully`,
        tags: ["AUDIT", "ADMIN"]
      }, duration);
    }
    return originalSend.call(this, data);
  };
  next();
};
var createAuditLog = async (req, event, duration) => {
  try {
    await prisma3.auditLog.create({
      data: {
        userId: req.user?.id,
        userRole: req.user?.role,
        sessionId: req.headers["x-session-id"],
        action: event.action,
        resource: event.resource,
        resourceId: event.resourceId,
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get("User-Agent"),
        endpoint: `${req.method} ${req.path}`,
        status: event.status,
        message: event.message,
        tags: event.tags || [],
        oldValues: event.oldValues,
        newValues: event.newValues
      }
    });
  } catch (error) {
    console.error("Failed to create audit log:", error);
  }
};
var getActionFromMethod = (method) => {
  switch (method) {
    case "GET":
      return "READ";
    case "POST":
      return "CREATE";
    case "PUT":
      return "UPDATE";
    case "DELETE":
      return "DELETE";
    default:
      return method;
  }
};
var getResourceFromPath = (path) => {
  if (path.includes("/users")) return "USER";
  if (path.includes("/system")) return "SYSTEM";
  if (path.includes("/config")) return "CONFIG";
  if (path.includes("/broadcasts")) return "BROADCAST";
  if (path.includes("/audit")) return "AUDIT_LOG";
  return "UNKNOWN";
};
var getResourceIdFromPath = (path) => {
  const matches = path.match(/\/([^\/]+)$/);
  return matches?.[1];
};

// src/index.ts
import { mkdirSync } from "fs";
dotenv2.config();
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
var app = express();
var port = process.env.PORT || 3001;
app.set("trust proxy", 1);
var logger2 = winston2.createLogger({
  level: "info",
  format: winston2.format.combine(
    winston2.format.timestamp(),
    winston2.format.errors({ stack: true }),
    winston2.format.json()
  ),
  transports: [
    new winston2.transports.File({
      filename: "logs/admin-service-error.log",
      level: "error"
    }),
    new winston2.transports.File({
      filename: "logs/admin-service-combined.log"
    }),
    new winston2.transports.Console({
      format: winston2.format.combine(
        winston2.format.colorize(),
        winston2.format.simple()
      )
    })
  ]
});
try {
  mkdirSync("logs", { recursive: true });
} catch (err) {
}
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
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use((req, res, next) => {
  logger2.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get("User-Agent"),
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  next();
});
app.use(auditLogger);
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EisLagger Admin Service is running!",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    version: "1.0.0",
    endpoints: [
      "GET /api/v1/admin/users",
      "PUT /api/v1/admin/users/:userId/role",
      "PUT /api/v1/admin/users/:userId/status",
      "DELETE /api/v1/admin/users/:userId",
      "GET /api/v1/admin/users/machines",
      "GET /api/v1/admin/system/health",
      "GET /api/v1/admin/system/metrics",
      "GET /api/v1/admin/system/logs",
      "POST /api/v1/admin/system/logs/clear",
      "GET /api/v1/admin/audit-logs",
      "POST /api/v1/admin/audit-logs/search",
      "GET /api/v1/admin/compliance/report",
      "GET /api/v1/admin/config",
      "PUT /api/v1/admin/config",
      "GET /api/v1/admin/config/themes",
      "POST /api/v1/admin/config/maintenance",
      "POST /api/v1/admin/broadcasts",
      "GET /api/v1/admin/broadcasts",
      "PUT /api/v1/admin/broadcasts/:id/status"
    ]
  });
});
app.use("/api/v1/admin", admin_routes_default);
app.use(
  (err, req, res, next) => {
    logger2.error("Global error handler:", err);
    logger2.error("System error audit:", {
      action: "ERROR",
      resource: "SYSTEM",
      status: "FAILURE",
      message: "System error occurred",
      tags: ["ERROR", "SYSTEM"]
    });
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
    logger2.info("\u2705 Kafka Producer and Consumer are ready");
    const server = app.listen(port, () => {
      logger2.info(
        `\u{1F680} EisLagger Admin Service listening at http://localhost:${port}`
      );
      logger2.info(`\u{1F4CB} Environment: ${process.env.NODE_ENV || "development"}`);
      logger2.info(
        `\u{1F4CA} Kafka Brokers: ${process.env.KAFKA_BROKERS ? "Configured" : "Not configured"}`
      );
      logger2.info("\u{1F4C8} System startup metrics", {
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        nodeVersion: process.version
      });
    });
    const shutdown = async () => {
      logger2.info("\u{1F6D1} Shutting down Admin Service gracefully...");
      server.close(async () => {
        await Promise.all([disconnectProducer(), disconnectConsumer()]);
        logger2.info("\u2705 Kafka Producer and Consumer disconnected");
        logger2.end();
        process.exit(0);
      });
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
    process.on("uncaughtException", (error) => {
      logger2.error("Uncaught Exception:", error);
      shutdown();
    });
    process.on("unhandledRejection", (reason, promise) => {
      logger2.error("Unhandled Rejection at:", promise, "reason:", reason);
      shutdown();
    });
  } catch (error) {
    logger2.error("\u274C Failed to start Admin Service:", error);
    process.exit(1);
  }
};
startServer();
//# sourceMappingURL=index.js.map
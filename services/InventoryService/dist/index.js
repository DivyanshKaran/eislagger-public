// src/index.ts
import express from "express";
import cors from "cors";
import dotenv2 from "dotenv";
import helmet from "helmet";
import hpp from "hpp";

// src/routes/inventory.routes.ts
import { Router } from "express";

// src/controllers/inventory.controller.ts
import { PrismaClient } from "@prisma/client";

// src/kafka/kafka.ts
import { Kafka } from "kafkajs";
var kafkaClient = new Kafka({
  clientId: "inventory-service",
  brokers: (process.env.KAFKA_BROKERS || "localhost:9092").split(",")
});
var producer = kafkaClient.producer();
var consumer = kafkaClient.consumer({ groupId: "inventory-service-group" });
var connectProducer = async () => {
  try {
    await producer.connect();
    console.log("\u2705 Kafka Producer connected");
  } catch (error) {
    console.error("\u274C Failed to connect Kafka Producer:", error);
    throw error;
  }
};
var disconnectProducer = async () => {
  try {
    await producer.disconnect();
    console.log("\u2705 Kafka Producer disconnected");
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
          key: event.message.stockItemId || event.message.factoryId || event.message.invoiceId || "general",
          value: JSON.stringify(event.message),
          timestamp: Date.now().toString()
        }
      ]
    });
    console.log(`\u{1F4E4} Event sent to ${event.topic}:`, event.message);
  } catch (error) {
    console.error(`\u274C Failed to send event to ${event.topic}:`, error);
    throw error;
  }
};
var connectConsumer = async () => {
  console.log("\u{1F680} Starting Kafka Consumer...");
  try {
    await consumer.connect();
    console.log("\u2705 Kafka Consumer connected");
    const topics = [
      "POS_TRANSACTION",
      "PURCHASE_ORDER_CREATED",
      "BUDGET_ALLOCATION_UPDATED"
    ];
    await consumer.subscribe({ topics, fromBeginning: false });
    console.log(`\u2705 Subscribed to topics: ${topics.join(", ")}`);
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        try {
          const eventData = JSON.parse(message.value?.toString() || "{}");
          console.log(`\u{1F4E5} Received event from ${topic}:`, eventData);
          await handleIncomingEvent(topic, eventData);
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
    console.log("\u2705 Kafka Consumer disconnected");
  } catch (error) {
    console.error("\u274C Failed to disconnect Kafka Consumer:", error);
    throw error;
  }
};
var handleIncomingEvent = async (topic, eventData) => {
  const { PrismaClient: PrismaClient2 } = await import("@prisma/client");
  const prisma2 = new PrismaClient2();
  try {
    switch (topic) {
      case "POS_TRANSACTION":
        await handlePosTransactionEvent(eventData, prisma2);
        break;
      case "PURCHASE_ORDER_CREATED":
        await handlePurchaseOrderCreatedEvent(eventData, prisma2);
        break;
      case "BUDGET_ALLOCATION_UPDATED":
        await handleBudgetAllocationUpdatedEvent(eventData, prisma2);
        break;
      default:
        console.log(`\u26A0\uFE0F Unhandled event type: ${topic}`);
    }
  } catch (error) {
    console.error(`\u274C Error handling ${topic} event:`, error);
  } finally {
    await prisma2.disconnect();
  }
};
var handlePosTransactionEvent = async (eventData, prisma2) => {
  try {
    const { shopId, items, transactionId } = eventData;
    console.log(`\u{1F4C9} Processing stock reduction for transaction ${transactionId} at shop ${shopId}`);
    console.log("Stock items processed:", items);
    await sendEvent({
      topic: "STOCK_UPDATED_AFTER_SALE",
      message: {
        transactionId,
        shopId,
        items,
        processedAt: (/* @__PURE__ */ new Date()).toISOString(),
        status: "PROCESSED"
      }
    });
  } catch (error) {
    console.error("\u274C Error processing POS transaction event:", error);
  }
};
var handlePurchaseOrderCreatedEvent = async (eventData, prisma2) => {
  try {
    const { shopId, items, clerkId, purchaseOrderId } = eventData;
    console.log(`\u{1F9FE} Creating invoice for purchase order ${purchaseOrderId} from shop ${shopId}`);
    const invoiceNumber = `INV-${Date.now().toString().slice(-8)}-${Math.random().toString(36).substring(2, 4).toUpperCase()}`;
    let subtotal = 0;
    const processedItems = [];
    for (const item of items) {
      const stockItems = await prisma2.stockItem.findMany({
        where: {
          flavorId: item.flavorId,
          status: "Approved",
          quantity: {
            gte: item.quantity
          }
        },
        orderBy: { createdAt: "asc" },
        // FIFO for expiring items first
        take: 1
      });
      if (stockItems.length === 0) {
        throw new Error(`No available stock for flavor ${item.flavorName}`);
      }
      const stockItem = stockItems[0];
      const itemTotal = Number(stockItem.cost) * item.quantity;
      subtotal += itemTotal;
      processedItems.push({
        stockItemId: stockItem.id,
        flavorId: item.flavorId,
        quantity: item.quantity,
        unitPrice: stockItem.cost,
        totalPrice: itemTotal
      });
    }
    const taxAmount = subtotal * 0.08;
    const totalAmount = subtotal + taxAmount;
    const invoice = await prisma2.invoice.create({
      data: {
        invoiceNumber,
        factoryId: eventData.factoryId || "default-factory",
        shopId,
        subtotal,
        taxAmount,
        totalAmount,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1e3),
        // 30 days from now
        notes: `Invoice for purchase order ${purchaseOrderId}`,
        items: {
          create: processedItems
        }
      },
      include: {
        items: {
          include: {
            stockItem: {
              include: {
                flavor: true
              }
            }
          }
        }
      }
    });
    console.log(`\u2705 Invoice ${invoiceNumber} created for purchase order ${purchaseOrderId}`);
    await sendEvent({
      topic: "INVOICE_GENERATED",
      message: {
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        purchaseOrderId,
        shopId,
        totalAmount,
        clerkId,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
    for (const item of processedItems) {
      await prisma2.stockItem.update({
        where: { id: item.stockItemId },
        data: {
          status: "Shipped",
          updatedAt: /* @__PURE__ */ new Date()
        }
      });
    }
  } catch (error) {
    console.error("\u274C Error processing purchase order created event:", error);
  }
};
var handleBudgetAllocationUpdatedEvent = async (eventData, prisma2) => {
  try {
    const { factoryId, newBudget, allocatedBy } = eventData;
    console.log(`\u{1F4B0} Updating budget allocation for factory ${factoryId} to ${newBudget}`);
    await prisma2.factory.update({
      where: { id: factoryId },
      data: {
        budget: newBudget,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    console.log(`\u2705 Budget updated for factory ${factoryId}`);
    await sendEvent({
      topic: "BUDGET_UPDATED_CONFIRMATION",
      message: {
        factoryId,
        newBudget,
        allocatedBy,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("\u274C Error processing budget allocation event:", error);
  }
};

// src/controllers/inventory.controller.ts
var prisma = new PrismaClient();
var getErrorMessage = (error) => {
  if (error instanceof Error) return error.message;
  return String(error);
};
var generateInvoiceNumber = () => {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.random().toString(36).substring(2, 4).toUpperCase();
  return `INV-${timestamp}-${random}`;
};
var getAllFactories = async (req, res) => {
  try {
    const { status, managerId, limit = 20, offset = 0 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (managerId) where.managerId = managerId;
    const [factories, totalCount] = await Promise.all([
      prisma.factory.findMany({
        where,
        include: {
          stockItems: {
            select: {
              quantity: true,
              status: true
            }
          },
          _count: {
            select: {
              stockItems: true,
              invoices: true
            }
          }
        },
        skip: Number(offset),
        take: Number(limit),
        orderBy: { createdAt: "desc" }
      }),
      prisma.factory.count({ where })
    ]);
    const factoriesWithMetrics = factories.map((factory) => {
      const stockItems = factory.stockItems;
      const totalStock = stockItems.reduce((sum, item) => sum + item.quantity, 0);
      const approvedStock = stockItems.filter((item) => item.status === "Approved").length;
      return {
        ...factory,
        metrics: {
          totalStockItems: factory._count.stockItems,
          totalInvoices: factory._count.invoices,
          totalStockQuantity: totalStock,
          approvedItemsRatio: stockItems.length > 0 ? approvedStock / stockItems.length : 0
        }
      };
    });
    res.json({
      success: true,
      factories: factoriesWithMetrics,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    console.error("GetAllFactories error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting factories",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getFactory = async (req, res) => {
  try {
    const { factoryId } = req.params;
    const factory = await prisma.factory.findUnique({
      where: { id: factoryId },
      include: {
        stockItems: {
          include: {
            flavor: true
          },
          orderBy: { createdAt: "desc" }
        },
        invoices: {
          take: 5,
          orderBy: { createdAt: "desc" }
        }
      }
    });
    if (!factory) {
      return res.status(404).json({
        success: false,
        error: {
          code: "FACTORY_NOT_FOUND",
          message: "Factory not found"
        }
      });
    }
    const totalActiveStock = factory.stockItems.filter((item) => item.status !== "Expired").length;
    const totalProductionValue = factory.stockItems.reduce((sum, item) => sum + Number(item.quantity) * Number(item.cost), 0);
    const budgetUtilization = factory.budget > 0 ? Math.min(100, Number(totalProductionValue) / Number(factory.budget) * 100) : 0;
    res.json({
      success: true,
      factory: {
        ...factory,
        statistics: {
          totalActiveStock,
          totalProductionValue,
          budgetUtilization: Math.round(budgetUtilization * 100) / 100
        }
      }
    });
  } catch (error) {
    console.error("GetFactory error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting factory",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateFactoryBudget = async (req, res) => {
  try {
    const { factoryId } = req.params;
    const { budget } = req.body;
    const factory = await prisma.factory.update({
      where: { id: factoryId },
      data: {
        budget,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    res.json({
      success: true,
      factory,
      message: "Factory budget updated successfully"
    });
    await sendEvent({
      topic: "BUDGET_ALLOCATION_UPDATED",
      message: {
        factoryId,
        newBudget: budget,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("UpdateFactoryBudget error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating factory budget",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getFactoryAnalytics = async (req, res) => {
  try {
    const { factoryId } = req.params;
    const { period = "month" } = req.query;
    const factory = await prisma.factory.findUnique({
      where: { id: factoryId }
    });
    if (!factory) {
      return res.status(404).json({
        success: false,
        error: {
          code: "FACTORY_NOT_FOUND",
          message: "Factory not found"
        }
      });
    }
    const now = /* @__PURE__ */ new Date();
    let startDate;
    switch (period) {
      case "day":
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case "week":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1e3);
        break;
      case "month":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case "quarter":
        startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
        break;
      case "year":
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    const stockItems = await prisma.stockItem.findMany({
      where: {
        factoryId,
        createdAt: {
          gte: startDate
        }
      },
      include: {
        flavor: true
      }
    });
    const totalProduction = stockItems.reduce((sum, item) => sum + item.quantity, 0);
    const averageQuality = stockItems.length > 0 ? stockItems.reduce((sum, item) => sum + item.qualityGrade.charCodeAt(0) - 64, 0) / stockItems.length : 0;
    const flavorCounts = {};
    stockItems.forEach((item) => {
      const flavor = item.flavor.name;
      flavorCounts[flavor] = (flavorCounts[flavor] || 0) + item.quantity;
    });
    const topFlavors = Object.entries(flavorCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, quantity]) => ({ name, quantity }));
    const dailyProduction = stockItems.reduce((acc, item) => {
      const date = item.createdAt.toISOString().split("T")[0];
      acc[date] = (acc[date] || 0) + item.quantity;
      return acc;
    }, {});
    res.json({
      success: true,
      factoryId,
      period,
      analytics: {
        totalProduction,
        averageQualityGrade: String.fromCharCode(Math.round(averageQuality) + 64),
        // Convert to letter grade
        itemsProduced: stockItems.length,
        topFlavorsByVolume: topFlavors,
        dailyProductionTrends: dailyProduction
      },
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    console.error("GetFactoryAnalytics error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting factory analytics",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createStockItem = async (req, res) => {
  try {
    const { factoryId } = req.params;
    const {
      flavorId,
      batchNumber,
      quantity,
      cost,
      expiryDate,
      qualityGrade = "A",
      notes
    } = req.body;
    const factory = await prisma.factory.findUnique({
      where: { id: factoryId }
    });
    if (!factory) {
      return res.status(404).json({
        success: false,
        error: {
          code: "FACTORY_NOT_FOUND",
          message: "Factory not found"
        }
      });
    }
    const flavor = await prisma.flavor.findUnique({
      where: { id: flavorId }
    });
    if (!flavor) {
      return res.status(404).json({
        success: false,
        error: {
          code: "FLAVOR_NOT_FOUND",
          message: "Flavor not found"
        }
      });
    }
    const stockItem = await prisma.stockItem.create({
      data: {
        factoryId,
        flavorId,
        batchNumber,
        quantity,
        cost,
        expiryDate: new Date(expiryDate),
        qualityGrade,
        notes,
        status: "Produced"
      },
      include: {
        flavor: true,
        factory: {
          select: {
            name: true
          }
        }
      }
    });
    res.status(201).json({
      success: true,
      stockItem,
      message: "Stock item created successfully"
    });
    await sendEvent({
      topic: "STOCK_REGISTERED",
      message: {
        stockItemId: stockItem.id,
        factoryId,
        flavorId,
        quantity,
        batchNumber,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("CreateStockItem error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error creating stock item",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getFactoryStockItems = async (req, res) => {
  try {
    const { factoryId } = req.params;
    const { status, qualityGrade, limit = 20, offset = 0 } = req.query;
    const where = { factoryId };
    if (status) where.status = status;
    if (qualityGrade) where.qualityGrade = qualityGrade;
    const [stockItems, totalCount] = await Promise.all([
      prisma.stockItem.findMany({
        where,
        include: {
          flavor: {
            select: {
              name: true,
              category: true,
              imageUrl: true
            }
          }
        },
        orderBy: { createdAt: "desc" },
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma.stockItem.count({ where })
    ]);
    res.json({
      success: true,
      stockItems,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    console.error("GetFactoryStockItems error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting stock items",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateStockItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const updates = req.body;
    const stockItem = await prisma.stockItem.update({
      where: { id: itemId },
      data: {
        ...updates,
        updatedAt: /* @__PURE__ */ new Date()
      },
      include: {
        flavor: true,
        factory: {
          select: {
            name: true
          }
        }
      }
    });
    res.json({
      success: true,
      stockItem,
      message: "Stock item updated successfully"
    });
    await sendEvent({
      topic: "STOCK_UPDATED",
      message: {
        stockItemId: itemId,
        updates,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("UpdateStockItem error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating stock item",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var deleteStockItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    await prisma.stockItem.delete({
      where: { id: itemId }
    });
    res.status(204).json({
      success: true,
      message: "Stock item deleted successfully"
    });
    await sendEvent({
      topic: "STOCK_DELETED",
      message: {
        stockItemId: itemId,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("DeleteStockItem error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error deleting stock item",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateStockItemExpiry = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { expiryDate, notificationSettings } = req.body;
    const stockItem = await prisma.stockItem.update({
      where: { id: itemId },
      data: {
        expiryDate: new Date(expiryDate),
        isExpired: new Date(expiryDate) < /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      },
      include: {
        flavor: true
      }
    });
    res.json({
      success: true,
      stockItem,
      message: "Stock item expiry updated successfully"
    });
    await sendEvent({
      topic: "EXPIRY_WARNING",
      message: {
        stockItemId: itemId,
        expiryDate,
        flavorName: stockItem.flavor.name,
        notificationSettings,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("UpdateStockItemExpiry error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating stock item expiry",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getAllFlavors = async (req, res) => {
  try {
    const { category, isActive, manufacturerId, limit = 150, offset = 0 } = req.query;
    const where = {};
    if (category) where.category = category;
    if (isActive !== void 0) where.isActive = isActive === "true";
    if (manufacturerId) where.manufacturerId = manufacturerId;
    const [flavors, totalCount] = await Promise.all([
      prisma.flavor.findMany({
        where,
        orderBy: [
          { category: "asc" },
          { name: "asc" }
        ],
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma.flavor.count({ where })
    ]);
    res.json({
      success: true,
      flavors,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    console.error("GetAllFlavors error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting flavors",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createFlavor = async (req, res) => {
  try {
    const flavorData = req.body;
    const flavor = await prisma.flavor.create({
      data: {
        ...flavorData,
        manufacturerId: req.user?.id
      }
    });
    res.status(201).json({
      success: true,
      flavor,
      message: "Flavor created successfully"
    });
  } catch (error) {
    console.error("CreateFlavor error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error creating flavor",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getFlavor = async (req, res) => {
  try {
    const { flavorId } = req.params;
    const flavor = await prisma.flavor.findUnique({
      where: { id: flavorId },
      include: {
        stockItems: {
          select: {
            quantity: true,
            status: true,
            factoryId: true
          }
        }
      }
    });
    if (!flavor) {
      return res.status(404).json({
        success: false,
        error: {
          code: "FLAVOR_NOT_FOUND",
          message: "Flavor not found"
        }
      });
    }
    const totalStock = flavor.stockItems.reduce((sum, item) => sum + item.quantity, 0);
    const activeStock = flavor.stockItems.filter((item) => item.status !== "Expired").length;
    res.json({
      success: true,
      flavor: {
        ...flavor,
        statistics: {
          totalStockQuantity: totalStock,
          activeStockItems: activeStock,
          totalFactories: new Set(flavor.stockItems.map((item) => item.factoryId)).size
        }
      }
    });
  } catch (error) {
    console.error("GetFlavor error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting flavor",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateFlavor = async (req, res) => {
  try {
    const { flavorId } = req.params;
    const updates = req.body;
    const flavor = await prisma.flavor.update({
      where: { id: flavorId },
      data: {
        ...updates,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    res.json({
      success: true,
      flavor,
      message: "Flavor updated successfully"
    });
  } catch (error) {
    console.error("UpdateFlavor error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating flavor",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var deleteFlavor = async (req, res) => {
  try {
    const { flavorId } = req.params;
    const flavor = await prisma.flavor.update({
      where: { id: flavorId },
      data: {
        isActive: false,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    res.json({
      success: true,
      flavor,
      message: "Flavor archived successfully"
    });
  } catch (error) {
    console.error("DeleteFlavor error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error archiving flavor",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createInvoice = async (req, res) => {
  try {
    const { shopId, items, dueDate, notes } = req.body;
    const invoiceNumber = generateInvoiceNumber();
    let subtotal = 0;
    const processedItems = [];
    for (const item of items) {
      const stockItem = await prisma.stockItem.findUnique({
        where: { id: item.stockItemId },
        include: { flavor: true }
      });
      if (!stockItem) {
        throw new Error(`Stock item ${item.stockItemId} not found`);
      }
      const itemTotal = Number(stockItem.cost) * item.quantity;
      subtotal += itemTotal;
      processedItems.push({
        stockItemId: item.stockItemId,
        flavorId: stockItem.flavorId,
        quantity: item.quantity,
        unitPrice: stockItem.cost,
        totalPrice: itemTotal
      });
    }
    const taxAmount = subtotal * 0.08;
    const totalAmount = subtotal + taxAmount;
    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        shopId,
        factoryId: req.body.factoryId,
        subtotal,
        taxAmount,
        totalAmount,
        dueDate: new Date(dueDate),
        notes,
        items: {
          create: processedItems
        }
      },
      include: {
        items: {
          include: {
            stockItem: {
              include: {
                flavor: true
              }
            }
          }
        }
      }
    });
    res.status(201).json({
      success: true,
      invoice,
      message: "Invoice created successfully"
    });
    await sendEvent({
      topic: "INVOICE_GENERATED",
      message: {
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        shopId,
        totalAmount,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("CreateInvoice error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error creating invoice",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getInvoice = async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        items: {
          include: {
            stockItem: {
              include: {
                flavor: true
              }
            }
          }
        },
        factory: {
          select: {
            name: true,
            location: true
          }
        }
      }
    });
    if (!invoice) {
      return res.status(404).json({
        success: false,
        error: {
          code: "INVOICE_NOT_FOUND",
          message: "Invoice not found"
        }
      });
    }
    res.json({
      success: true,
      invoice
    });
  } catch (error) {
    console.error("GetInvoice error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting invoice",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateInvoiceStatus = async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const { status } = req.body;
    const invoice = await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status,
        paymentDate: status === "Paid" ? /* @__PURE__ */ new Date() : null,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    res.json({
      success: true,
      invoice,
      message: "Invoice status updated successfully"
    });
  } catch (error) {
    console.error("UpdateInvoiceStatus error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating invoice status",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getAllInvoices = async (req, res) => {
  try {
    const { status, factoryId, shopId, limit = 20, offset = 0 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (factoryId) where.factoryId = factoryId;
    if (shopId) where.shopId = shopId;
    const [invoices, totalCount] = await Promise.all([
      prisma.invoice.findMany({
        where,
        include: {
          factory: {
            select: {
              name: true
            }
          },
          items: {
            select: {
              quantity: true,
              totalPrice: true
            }
          }
        },
        orderBy: { createdAt: "desc" },
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma.invoice.count({ where })
    ]);
    res.json({
      success: true,
      invoices,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    console.error("GetAllInvoices error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting invoices",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getAllSuppliers = async (req, res) => {
  try {
    const { specialties, isActive, limit = 20, offset = 0 } = req.query;
    const where = {};
    if (specialties) {
      where.specialties = {
        has: specialties
      };
    }
    if (isActive !== void 0) where.isActive = isActive === "true";
    const [suppliers, totalCount] = await Promise.all([
      prisma.supplier.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma.supplier.count({ where })
    ]);
    res.json({
      success: true,
      suppliers,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    console.error("GetAllSuppliers error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting suppliers",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createSupplier = async (req, res) => {
  try {
    const supplierData = req.body;
    const supplier = await prisma.supplier.create({
      data: supplierData
    });
    res.status(201).json({
      success: true,
      supplier,
      message: "Supplier created successfully"
    });
  } catch (error) {
    console.error("CreateSupplier error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error creating supplier",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateSupplier = async (req, res) => {
  try {
    const { supplierId } = req.params;
    const updates = req.body;
    const supplier = await prisma.supplier.update({
      where: { id: supplierId },
      data: {
        ...updates,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    res.json({
      success: true,
      supplier,
      message: "Supplier updated successfully"
    });
  } catch (error) {
    console.error("UpdateSupplier error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating supplier",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var healthCheck = (req, res) => {
  res.json({
    success: true,
    message: "Inventory Service is healthy",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    version: "1.0.0"
  });
};
var createReservation = async (req, res) => {
  try {
    const { shopId, items, idempotencyKey } = req.body;
    if (!shopId || !Array.isArray(items)) {
      return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "shopId and items are required" } });
    }
    const reservationId = `res_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    res.status(201).json({ success: true, reservationId, idempotencyKey });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Error creating reservation" } });
  }
};
var releaseReservation = async (req, res) => {
  try {
    res.json({ success: true, released: true });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Error releasing reservation" } });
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

// src/middleware/roleCheck.ts
var isManufacturer = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required"
      }
    });
  }
  if (req.user.role !== "Manufacturer") {
    return res.status(403).json({
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "Access restricted to Manufacturer role"
      }
    });
  }
  next();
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
var hasRole = (...allowedRoles) => {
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
import { z, ZodError } from "zod";
var getFactorySchema = z.object({
  params: z.object({
    factoryId: z.string().uuid("Invalid factory ID")
  })
});
var updateFactoryBudgetSchema = z.object({
  params: z.object({
    factoryId: z.string().uuid("Invalid factory ID")
  }),
  body: z.object({
    budget: z.number().min(0, "Budget must be positive")
  })
});
var getFactoryAnalyticsSchema = z.object({
  params: z.object({
    factoryId: z.string().uuid("Invalid factory ID")
  }),
  query: z.object({
    period: z.enum(["day", "week", "month", "quarter", "year"]).optional()
  })
});
var createStockItemSchema = z.object({
  params: z.object({
    factoryId: z.string().uuid("Invalid factory ID")
  }),
  body: z.object({
    flavorId: z.string().uuid("Invalid flavor ID"),
    batchNumber: z.string().min(1, "Batch number is required"),
    quantity: z.number().positive("Quantity must be positive"),
    cost: z.number().positive("Cost must be positive"),
    expiryDate: z.string().datetime("Invalid expiry date"),
    qualityGrade: z.enum(["A", "B", "C", "F"]).optional(),
    notes: z.string().optional()
  })
});
var getStockItemsSchema = z.object({
  params: z.object({
    factoryId: z.string().uuid("Invalid factory ID")
  }),
  query: z.object({
    status: z.string().optional(),
    qualityGrade: z.string().optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    offset: z.string().regex(/^\d+$/).transform(Number).optional()
  })
});
var updateStockItemSchema = z.object({
  params: z.object({
    itemId: z.string().uuid("Invalid stock item ID")
  }),
  body: z.object({
    quantity: z.number().positive().optional(),
    cost: z.number().positive().optional(),
    qualityGrade: z.enum(["A", "B", "C", "F"]).optional(),
    approvalStatus: z.enum(["Pending", "Approved", "Rejected", "Hold"]).optional(),
    status: z.enum(["Produced", "QualityControl", "Approved", "Shipped", "Delivered", "Rejected", "Expired"]).optional(),
    notes: z.string().optional()
  })
});
var deleteStockItemSchema = z.object({
  params: z.object({
    itemId: z.string().uuid("Invalid stock item ID")
  })
});
var updateStockItemExpirySchema = z.object({
  params: z.object({
    itemId: z.string().uuid("Invalid stock item ID")
  }),
  body: z.object({
    expiryDate: z.string().datetime("Invalid expiry date"),
    notificationSettings: z.object({
      enabled: z.boolean().optional(),
      daysBeforeExpiry: z.number().min(1).optional()
    }).optional()
  })
});
var createFlavorSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Flavor name must be at least 2 characters"),
    description: z.string().optional(),
    category: z.enum(["Classic", "Chocolate", "International", "Premium", "Seasonal", "SugarFree", "Vegan"]),
    baseFlavor: z.string().min(1, "Base flavor is required"),
    ingredients: z.array(z.string()).optional(),
    allergens: z.array(z.string()).optional(),
    caloriesPer100g: z.number().positive().optional(),
    fatPer100g: z.number().positive().optional(),
    sugarPer100g: z.number().positive().optional(),
    basePrice: z.number().positive("Base price must be positive"),
    productionCost: z.number().positive("Production cost must be positive"),
    imageUrl: z.string().url().optional()
  })
});
var getFlavorSchema = z.object({
  params: z.object({
    flavorId: z.string().uuid("Invalid flavor ID")
  })
});
var updateFlavorSchema = z.object({
  params: z.object({
    flavorId: z.string().uuid("Invalid flavor ID")
  }),
  body: z.object({
    name: z.string().min(2).optional(),
    description: z.string().optional(),
    category: z.enum(["Classic", "Chocolate", "International", "Premium", "Seasonal", "SugarFree", "Vegan"]).optional(),
    baseFlavor: z.string().optional(),
    ingredients: z.array(z.string()).optional(),
    allergens: z.array(z.string()).optional(),
    caloriesPer100g: z.number().positive().optional(),
    fatPer100g: z.number().positive().optional(),
    sugarPer100g: z.number().positive().optional(),
    basePrice: z.number().positive().optional(),
    productionCost: z.number().positive().optional(),
    imageUrl: z.string().url().optional(),
    isActive: z.boolean().optional()
  })
});
var deleteFlavorSchema = z.object({
  params: z.object({
    flavorId: z.string().uuid("Invalid flavor ID")
  })
});
var getFlavorsSchema = z.object({
  query: z.object({
    category: z.string().optional(),
    isActive: z.string().optional(),
    manufacturerId: z.string().optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    offset: z.string().regex(/^\d+$/).transform(Number).optional()
  })
});
var createInvoiceSchema = z.object({
  body: z.object({
    factoryId: z.string().uuid("Invalid factory ID"),
    shopId: z.string().uuid("Invalid shop ID").optional(),
    items: z.array(z.object({
      stockItemId: z.string().uuid("Invalid stock item ID"),
      quantity: z.number().positive("Quantity must be positive")
    })).min(1, "At least one item is required"),
    dueDate: z.string().datetime("Invalid due date").optional(),
    notes: z.string().optional()
  })
});
var getInvoiceSchema = z.object({
  params: z.object({
    invoiceId: z.string().uuid("Invalid invoice ID")
  })
});
var updateInvoiceStatusSchema = z.object({
  params: z.object({
    invoiceId: z.string().uuid("Invalid invoice ID")
  }),
  body: z.object({
    status: z.enum(["Draft", "Pending", "Sent", "Paid", "Overdue", "Cancelled"])
  })
});
var getInvoicesSchema = z.object({
  query: z.object({
    status: z.string().optional(),
    factoryId: z.string().optional(),
    shopId: z.string().optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    offset: z.string().regex(/^\d+$/).transform(Number).optional()
  })
});
var createSupplierSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Supplier name must be at least 2 characters"),
    companyName: z.string().optional(),
    contactPerson: z.string().optional(),
    email: z.string().email("Invalid email address"),
    phone: z.string().regex(/^\+?[\d\s\-\(\)]+$/).optional(),
    address: z.string().min(5, "Address must be at least 5 characters"),
    specialties: z.array(z.string()).optional(),
    rating: z.number().min(1).max(5).optional(),
    taxId: z.string().optional(),
    paymentTerms: z.string().optional()
  })
});
var getSupplierSchema = z.object({
  params: z.object({
    supplierId: z.string().uuid("Invalid supplier ID")
  })
});
var updateSupplierSchema = z.object({
  params: z.object({
    supplierId: z.string().uuid("Invalid supplier ID")
  }),
  body: z.object({
    name: z.string().min(2).optional(),
    companyName: z.string().optional(),
    contactPerson: z.string().optional(),
    email: z.string().email().optional(),
    phone: z.string().regex(/^\+?[\d\s\-\(\)]+$/).optional(),
    address: z.string().min(5).optional(),
    specialties: z.array(z.string()).optional(),
    rating: z.number().min(1).max(5).optional(),
    taxId: z.string().optional(),
    paymentTerms: z.string().optional(),
    isActive: z.boolean().optional()
  })
});
var getSuppliersSchema = z.object({
  query: z.object({
    specialties: z.string().optional(),
    isActive: z.string().optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    offset: z.string().regex(/^\d+$/).transform(Number).optional()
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
      if (error instanceof ZodError) {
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

// src/routes/inventory.routes.ts
var router = Router();
router.get("/factories", getAllFactories);
router.get("/factories/:factoryId", validate(getFactorySchema), getFactory);
router.put("/factories/:factoryId/budget", isAuthenticated, isExecutive, validate(updateFactoryBudgetSchema), updateFactoryBudget);
router.get("/factories/:factoryId/analytics", validate(getFactoryAnalyticsSchema), getFactoryAnalytics);
router.post("/factories/:factoryId/stock-items", isAuthenticated, isManufacturer, validate(createStockItemSchema), createStockItem);
router.get("/factories/:factoryId/stock-items", validate(getStockItemsSchema), getFactoryStockItems);
router.put("/stock-items/:itemId", isAuthenticated, isManufacturer, validate(updateStockItemSchema), updateStockItem);
router.delete("/stock-items/:itemId", isAuthenticated, isManufacturer, validate(deleteStockItemSchema), deleteStockItem);
router.post("/stock-items/:itemId/expiry", isAuthenticated, isManufacturer, validate(updateStockItemExpirySchema), updateStockItemExpiry);
router.get("/flavors", validate(getFlavorsSchema), getAllFlavors);
router.post("/flavors", isAuthenticated, isManufacturer, validate(createFlavorSchema), createFlavor);
router.get("/flavors/:flavorId", validate(getFlavorSchema), getFlavor);
router.put("/flavors/:flavorId", isAuthenticated, isManufacturer, validate(updateFlavorSchema), updateFlavor);
router.delete("/flavors/:flavorId", isAuthenticated, isManufacturer, validate(deleteFlavorSchema), deleteFlavor);
router.post("/invoices", isAuthenticated, hasRole("Executive", "Manufacturer"), validate(createInvoiceSchema), createInvoice);
router.get("/invoices/:invoiceId", isAuthenticated, validate(getInvoiceSchema), getInvoice);
router.put("/invoices/:invoiceId/status", isAuthenticated, isExecutive, validate(updateInvoiceStatusSchema), updateInvoiceStatus);
router.get("/invoices", isAuthenticated, validate(getInvoicesSchema), getAllInvoices);
router.get("/suppliers", validate(getSuppliersSchema), getAllSuppliers);
router.post("/suppliers", isAuthenticated, isManufacturer, validate(createSupplierSchema), createSupplier);
router.put("/suppliers/:supplierId", isAuthenticated, isManufacturer, validate(updateSupplierSchema), updateSupplier);
router.get("/health", healthCheck);
router.post("/reservations", createReservation);
router.post("/reservations/release", releaseReservation);
var inventory_routes_default = router;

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
  // 15 minutes
  max: 100,
  message: "Too many requests from this IP, please try again after 15 minutes"
});
var writeLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 50,
  message: "Too many write operations from this IP, please try again after 15 minutes"
});
var publicLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 200,
  message: "Too many requests from this IP, please try again after 15 minutes"
});

// src/index.ts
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
var port = process.env.PORT || 3003;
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
      // Admin service (if needed)
      "http://localhost:3002",
      // Auth service (if needed)
      "http://localhost:3004",
      // Sales service (if needed)
      "http://localhost:3005"
      // Communications service (if needed)
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(apiLimiter);
app.use((req, res, next) => {
  console.log(`${(/* @__PURE__ */ new Date()).toISOString()} - ${req.method} ${req.path}`);
  next();
});
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EisLagger Inventory Service is running!",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    version: "1.0.0",
    endpoints: [
      "GET /api/v1/inventory/factories",
      "GET /api/v1/inventory/factories/:factoryId",
      "PUT /api/v1/inventory/factories/:factoryId/budget",
      "GET /api/v1/inventory/factories/:factoryId/analytics",
      "POST /api/v1/inventory/factories/:factoryId/stock-items",
      "GET /api/v1/inventory/data/:factoryId/stock-items",
      "PUT /api/v1/inventory/stock-items/:itemId",
      "DELETE /api/v1/inventory/stock-items/:itemId",
      "POST /api/v1/inventory/stock-items/:itemId/expiry",
      "GET /api/v1/inventory/flavors",
      "POST /api/v1/inventory/flavors",
      "GET /api/v1/inventory/flavors/:flavorId",
      "PUT /api/v1/inventory/flavors/:flavorId",
      "DELETE /api/v1/inventory/flavors/:flavorId",
      "POST /api/v1/inventory/invoices",
      "GET /api/v1/inventory/invoices/:invoiceId",
      "PUT /api/v1/inventory/invoices/:invoiceId/status",
      "GET /api/v1/inventory/invoices",
      "GET /api/v1/inventory/suppliers",
      "POST /api/v1/inventory/suppliers",
      "PUT /api/v1/inventory/suppliers/:supplierId",
      "GET /api/v1/inventory/health"
    ]
  });
});
app.use("/api/v1/inventory", inventory_routes_default);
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
    const server = app.listen(port, () => {
      console.log(
        `EisLagger Inventory Service listening at http://localhost:${port}`
      );
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(
        `Kafka Brokers: ${process.env.KAFKA_BROKERS ? "Configured" : "Not configured"}`
      );
    });
    const shutdown = async () => {
      console.log("Shutting down Inventory Service gracefully...");
      server.close(async () => {
        await Promise.all([disconnectProducer(), disconnectConsumer()]);
        console.log("Kafka Producer and Consumer disconnected.");
        process.exit(0);
      });
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start Inventory Service:", error);
    process.exit(1);
  }
};
startServer();
//# sourceMappingURL=index.js.map
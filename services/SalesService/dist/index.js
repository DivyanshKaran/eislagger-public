// src/index.ts
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import hpp from "hpp";

// src/routes/sales.routes.ts
import { Router } from "express";

// src/controllers/sales.controller.ts
import { PrismaClient as PrismaClient3 } from "@prisma/client";

// src/kafka/kafka.ts
import { Kafka, Partitioners } from "kafkajs";
import { PrismaClient } from "@prisma/client";
var kafka = new Kafka({
  clientId: "sales-service",
  brokers: ["localhost:9092"]
  // Replace with your Kafka broker address
});
var producer = kafka.producer({
  createPartitioner: Partitioners.LegacyPartitioner
});
var isConnected = false;
var prisma = new PrismaClient();
var consumer = kafka.consumer({ groupId: "sales-service-inventory-consumers" });
var isConsumerConnected = false;
var connectProducer = async () => {
  if (isConnected) return;
  await producer.connect();
  isConnected = true;
  console.log("Kafka producer connected");
};
var sendAuditLog = async (logData) => {
  if (!isConnected) {
    throw new Error("Kafka producer is not connected.");
  }
  await producer.send({
    topic: "Audit_Logs",
    messages: [{ value: JSON.stringify(logData) }]
  });
  console.log("Audit log sent:", logData);
};
var disconnectProducer = async () => {
  if (!isConnected) return;
  await producer.disconnect();
  isConnected = false;
  console.log("Kafka producer disconnected");
};
var startInventoryConsumer = async () => {
  if (isConsumerConnected) return;
  await consumer.connect();
  isConsumerConnected = true;
  await consumer.subscribe({ topic: "inventory.flavor.v1", fromBeginning: false });
  await consumer.run({
    eachMessage: async ({ message }) => {
      try {
        const value = message.value?.toString();
        if (!value) return;
        const event = JSON.parse(value);
        const type = event.type;
        const flavor = event.flavor;
        if (!flavor?.id) return;
        if (type === "flavor.created" || type === "flavor.updated") {
          await prisma.shopStock.updateMany({
            where: { flavorId: flavor.id },
            data: {
              flavorName: flavor.name ?? void 0,
              flavorDescription: flavor.description ?? void 0,
              category: flavor.category ?? void 0,
              updatedAt: /* @__PURE__ */ new Date()
            }
          });
          console.log(`ShopStock cache refreshed for flavor ${flavor.id}`);
        }
      } catch (err) {
        console.error("Inventory consumer error:", err);
      }
    }
  });
};
var stopInventoryConsumer = async () => {
  if (!isConsumerConnected) return;
  await consumer.disconnect();
  isConsumerConnected = false;
};

// src/saga/orderSaga.ts
import { PrismaClient as PrismaClient2, SagaState } from "@prisma/client";
var prisma2 = new PrismaClient2();
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function startOrderSaga(opts) {
  const saga = await prisma2.orderSaga.create({
    data: {
      orderId: opts.orderId,
      idempotencyKey: opts.idempotencyKey,
      state: SagaState.ReservingInventory,
      currentStep: "reserve-inventory",
      payload: { shopId: opts.shopId, items: opts.items, totalAmount: opts.totalAmount }
    }
  });
  try {
    await attempt(async () => reserveInventory(opts.shopId, opts.items), saga.id, "reserve-inventory");
    await attempt(async () => chargePayment(opts.totalAmount), saga.id, "charge-payment");
    await attempt(async () => confirmOrder(opts.orderId), saga.id, "confirm-order");
    await attempt(async () => notifyCommunications(opts.orderId), saga.id, "notify");
    await prisma2.orderSaga.update({ where: { id: saga.id }, data: { state: SagaState.Completed, currentStep: "done" } });
  } catch (err) {
    await prisma2.orderSaga.update({ where: { id: saga.id }, data: { state: SagaState.Compensating, lastError: String(err?.message || err) } });
    try {
      await releaseInventory(opts.shopId, opts.items);
    } catch {
    }
    await prisma2.orderSaga.update({ where: { id: saga.id }, data: { state: SagaState.Failed } });
  }
}
async function attempt(fn, sagaId, step, retries = 3, backoffMs = 300) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      await prisma2.orderSaga.update({ where: { id: sagaId }, data: { currentStep: step, attempts: { increment: 1 } } });
      await fn();
      return;
    } catch (err) {
      lastErr = err;
      await prisma2.orderSaga.update({ where: { id: sagaId }, data: { lastError: String(err?.message || err) } });
      await sleep(backoffMs * (i + 1));
    }
  }
  throw lastErr;
}
async function reserveInventory(shopId, items) {
  const url = process.env.INVENTORY_SERVICE_URL || "http://localhost:3003/api/v1/inventory";
  const res = await fetch(`${url}/reservations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ shopId, items, idempotencyKey: cryptoRandom() })
  });
  if (!res.ok) throw new Error(`reserveInventory failed: ${res.status}`);
}
async function releaseInventory(shopId, items) {
  const url = process.env.INVENTORY_SERVICE_URL || "http://localhost:3003/api/v1/inventory";
  await fetch(`${url}/reservations/release`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ shopId, items })
  }).catch(() => void 0);
}
async function chargePayment(amount) {
  const url = process.env.SALES_SERVICE_URL || "http://localhost:3004/api/v1/sales";
  const res = await fetch(`${url}/payments/charge`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, idempotencyKey: cryptoRandom() })
  });
  if (!res.ok) throw new Error(`chargePayment failed: ${res.status}`);
}
async function confirmOrder(orderId) {
  await prisma2.purchaseOrder.update({ where: { id: orderId }, data: { status: "Submitted", updatedAt: /* @__PURE__ */ new Date() } });
}
async function notifyCommunications(orderId) {
  const url = process.env.COMMUNICATIONS_SERVICE_URL || "http://localhost:3005/api/v1/communications";
  const res = await fetch(`${url}/notifications`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Order Confirmed", message: `Order ${orderId} confirmed`, severity: "info" })
  });
  if (!res.ok) {
  }
}
function cryptoRandom() {
  return `idem_${Math.random().toString(36).slice(2, 10)}`;
}

// src/controllers/sales.controller.ts
var prisma3 = new PrismaClient3();
var getErrorMessage = (error) => {
  if (error instanceof Error) return error.message;
  return String(error);
};
var generateNumber = (prefix) => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.random().toString(36).substring(2, 4).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};
var getAllShops = async (req, res) => {
  try {
    const { status, managerId, limit = 10, offset = 0 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (managerId) where.managerId = managerId;
    const [shops, totalCount] = await Promise.all([
      prisma3.shop.findMany({
        where,
        include: {
          stock: true,
          transactions: {
            take: 1,
            orderBy: { createdAt: "desc" }
          },
          reviews: {
            select: {
              rating: true
            }
          }
        },
        skip: Number(offset),
        take: Number(limit),
        orderBy: { createdAt: "desc" }
      }),
      prisma3.shop.count({ where })
    ]);
    const shopsWithRatings = shops.map((shop) => {
      const ratings = shop.reviews.map((r) => r.rating);
      const averageRating = ratings.length > 0 ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : 0;
      return {
        ...shop,
        averageRating: Math.round(averageRating * 10) / 10,
        reviewCount: ratings.length
      };
    });
    res.json({
      success: true,
      shops: shopsWithRatings,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    console.error("GetAllShops error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting shops",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createShop = async (req, res) => {
  try {
    const { name, location, address, phone, email, managerId, hours, services, capacity } = req.body;
    const shop = await prisma3.shop.create({
      data: {
        name,
        location,
        address,
        phone,
        email,
        managerId,
        hours: hours || {},
        services: services || ["dine-in"],
        capacity: capacity || 50
      }
    });
    res.status(201).json({
      success: true,
      shop,
      message: "Shop created successfully"
    });
    await sendAuditLog({
      eventType: "SHOP_CREATED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: managerId || req.user?.id,
      details: {
        shopId: shop.id,
        shopName: shop.name,
        location: shop.location
      }
    });
  } catch (error) {
    console.error("CreateShop error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error creating shop",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getShop = async (req, res) => {
  try {
    const { shopId } = req.params;
    const shop = await prisma3.shop.findUnique({
      where: { id: shopId },
      include: {
        stock: true,
        transactions: {
          take: 10,
          orderBy: { createdAt: "desc" },
          include: {
            items: true
          }
        },
        purchaseOrders: {
          take: 10,
          orderBy: { createdAt: "desc" }
        },
        reviews: {
          orderBy: { createdAt: "desc" },
          take: 10
        }
      }
    });
    if (!shop) {
      return res.status(404).json({
        success: false,
        error: {
          code: "SHOP_NOT_FOUND",
          message: "Shop not found)"
        }
      });
    }
    const totalRevenue = await prisma3.posTransaction.aggregate({
      where: { shopId },
      _sum: { totalAmount: true }
    });
    const totalTransactions = await prisma3.posTransaction.count({
      where: { shopId }
    });
    const averageRating = await prisma3.review.aggregate({
      where: { shopId },
      _avg: { rating: true }
    });
    res.json({
      success: true,
      shop: {
        ...shop,
        statistics: {
          totalRevenue: totalRevenue._sum.totalAmount || 0,
          totalTransactions,
          averageRating: averageRating._avg.rating || 0,
          reviewCount: shop.reviews.length
        }
      }
    });
  } catch (error) {
    console.error("GetShop error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting shop",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateShop = async (req, res) => {
  try {
    const { shopId } = req.params;
    const updates = req.body;
    const shop = await prisma3.shop.update({
      where: { id: shopId },
      data: {
        ...updates,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    res.json({
      success: true,
      shop,
      message: "Shop updated successfully"
    });
    await sendAuditLog({
      eventType: "SHOP_UPDATED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: req.user?.id,
      details: {
        shopId,
        updates
      }
    });
  } catch (error) {
    console.error("UpdateShop error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating shop",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var deleteShop = async (req, res) => {
  try {
    const { shopId } = req.params;
    await prisma3.shop.delete({
      where: { id: shopId }
    });
    res.status(204).json({
      success: true,
      message: "Shop deleted successfully"
    });
    await sendAuditLog({
      eventType: "SHOP_DELETED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: req.user?.id,
      details: { shopId }
    });
  } catch (error) {
    console.error("DeleteShop error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error deleting shop",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getShopAnalytics = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { period = "month" } = req.query;
    const shop = await prisma3.shop.findUnique({
      where: { id: shopId }
    });
    if (!shop) {
      return res.status(404).json({
        success: false,
        error: {
          code: "SHOP_NOT_FOUND",
          message: "Shop not found"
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
    const transactions = await prisma3.posTransaction.findMany({
      where: {
        shopId,
        createdAt: {
          gte: startDate
        }
      },
      include: {
        items: true
      }
    });
    const totalRevenue = transactions.reduce((sum, t) => sum + Number(t.totalAmount), 0);
    const transactionCount = transactions.length;
    const averageTransactionValue = transactionCount > 0 ? totalRevenue / transactionCount : 0;
    const itemCounts = {};
    transactions.forEach((transaction) => {
      transaction.items.forEach((item) => {
        const key = `${item.flavorName}-${item.flavorId}`;
        itemCounts[key] = (itemCounts[key] || 0) + item.quantity;
      });
    });
    const popularItems = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([key, count]) => {
      const [name, id] = key.split("-");
      return { flavorId: id, flavorName: name, quantity: count };
    });
    const dailyRevenue = transactions.reduce((acc, transaction) => {
      const date = transaction.createdAt.toISOString().split("T")[0];
      acc[date] = (acc[date] || 0) + Number(transaction.totalAmount);
      return acc;
    }, {});
    const response = {
      success: true,
      shopId,
      period,
      metrics: {
        totalRevenue,
        transactionCount,
        averageTransactionValue
      },
      popularItems,
      dailyRevenue,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    };
    res.json(response);
    await sendAuditLog({
      eventType: "ANALYTICS_VIEWED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: req.user?.id,
      details: { shopId, period }
    });
  } catch (error) {
    console.error("GetShopAnalytics error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting shop analytics",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getShopMenu = async (req, res) => {
  try {
    const { shopId } = req.params;
    const menu = await prisma3.shopStock.findMany({
      where: {
        shopId,
        isAvailable: true
      },
      select: {
        id: true,
        flavorId: true,
        flavorName: true,
        flavorDescription: true,
        category: true,
        pricePerUnit: true,
        unit: true,
        allergies: true,
        quantity: true
      },
      orderBy: [
        { category: "asc" },
        { flavorName: "asc" }
      ]
    });
    res.json({
      success: true,
      menu,
      shopId
    });
  } catch (error) {
    console.error("GetShopMenu error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting shop menu",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getShopInventory = async (req, res) => {
  try {
    const { shopId } = req.params;
    const inventory = await prisma3.shopStock.findMany({
      where: { shopId },
      include: {
        shop: {
          select: {
            name: true
          }
        }
      },
      orderBy: [
        { category: "asc" },
        { flavorName: "asc" }
      ]
    });
    const inventoryWithAlerts = inventory.map((item) => ({
      ...item,
      stockLevel: item.quantity <= item.minQuantity ? "low" : item.quantity >= item.maxQuantity ? "high" : "normal",
      isLowStock: item.quantity <= item.minQuantity,
      isOutOfStock: item.quantity <= 0
    }));
    res.json({
      success: true,
      inventory: inventoryWithAlerts,
      shopId,
      summary: {
        totalItems: inventory.length,
        lowStockItems: inventoryWithAlerts.filter((item) => item.isLowStock).length,
        outOfStockItems: inventoryWithAlerts.filter((item) => item.isOutOfStock).length
      }
    });
  } catch (error) {
    console.error("GetShopInventory error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting shop inventory",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateShopStock = async (req, res) => {
  try {
    const { shopId, stockId } = req.params;
    const { quantity, pricePerUnit, isAvailable, minQuantity, maxQuantity } = req.body;
    const stock = await prisma3.shopStock.update({
      where: { id: stockId },
      data: {
        quantity,
        pricePerUnit,
        isAvailable,
        minQuantity,
        maxQuantity,
        updatedAt: /* @__PURE__ */ new Date()
      }
    });
    res.json({
      success: true,
      stock,
      message: "Stock updated successfully"
    });
    await sendAuditLog({
      eventType: "STOCK_UPDATED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: req.user?.id,
      details: { shopId, stockId, updates: req.body }
    });
  } catch (error) {
    console.error("UpdateShopStock error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating stock",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createPosTransaction = async (req, res) => {
  try {
    const { shopId } = req.params;
    const {
      items,
      clerkId,
      patronId,
      customerInfo = {},
      paymentMethod = "cash",
      discountAmount = 0,
      taxRate = 0.08
    } = req.body;
    const transaction = await prisma3.$transaction(async (tx) => {
      let subtotal = 0;
      const processedItems = [];
      for (const item of items) {
        const stock = await tx.shopStock.findFirst({
          where: {
            shopId,
            flavorId: item.flavorId
          }
        });
        if (!stock) {
          throw new Error(`Flavor ${item.flavorName} not available at this shop`);
        }
        if (stock.quantity < item.quantity) {
          throw new Error(`Insufficient stock for ${item.flavorName}. Available: ${stock.quantity}`);
        }
        const itemTotal = Number(stock.pricePerUnit) * item.quantity;
        subtotal += itemTotal;
        processedItems.push({
          stockId: stock.id,
          flavorId: stock.flavorId,
          flavorName: stock.flavorName,
          quantity: item.quantity,
          unitPrice: stock.pricePerUnit,
          totalPrice: itemTotal,
          customizations: item.customizations || []
        });
      }
      const taxAmount = subtotal * taxRate;
      const totalAmount = subtotal + taxAmount - discountAmount;
      const transactionNumber = generateNumber("TXN");
      const newTransaction = await tx.posTransaction.create({
        data: {
          shopId,
          transactionNumber,
          clerkId,
          patronId,
          subtotal,
          taxAmount,
          discountAmount,
          totalAmount,
          paymentMethod,
          customerName: customerInfo.name,
          customerEmail: customerInfo.email,
          customerPhone: customerInfo.phone,
          items: {
            create: processedItems.map((item) => ({
              stockId: item.stockId,
              flavorId: item.flavorId,
              flavorName: item.flavorName,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.totalPrice,
              customizations: item.customizations
            }))
          }
        },
        include: {
          items: true,
          shop: {
            select: {
              name: true,
              location: true
            }
          }
        }
      });
      for (const item of processedItems) {
        await tx.shopStock.update({
          where: { id: item.stockId },
          data: {
            quantity: {
              decrement: item.quantity
            }
          }
        });
      }
      return newTransaction;
    });
    res.status(201).json({
      success: true,
      transaction,
      message: "Transaction completed successfully"
    });
    await sendAuditLog({
      eventType: "POS_TRANSACTION_COMPLETED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: clerkId,
      details: {
        shopId,
        transactionId: transaction.id,
        transactionNumber: transaction.transactionNumber,
        items: transaction.items,
        totalAmount: transaction.totalAmount,
        clerkId,
        patronId
      }
    });
  } catch (error) {
    console.error("CreatePosTransaction error:", error);
    res.status(400).json({
      success: false,
      error: {
        code: "TRANSACTION_FAILED",
        message: getErrorMessage(error),
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getShopTransactions = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { limit = 20, offset = 0, dateFrom, dateTo } = req.query;
    const where = { shopId };
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }
    const [transactions, totalCount] = await Promise.all([
      prisma3.posTransaction.findMany({
        where,
        include: {
          items: true
        },
        orderBy: { createdAt: "desc" },
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma3.posTransaction.count({ where })
    ]);
    res.json({
      success: true,
      transactions,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    console.error("GetShopTransactions error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting transactions",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createPurchaseOrder = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { items, clerkId, notes = "", priority = "Normal" } = req.body;
    const purchaseOrder = await prisma3.$transaction(async (tx) => {
      let subtotal = 0;
      const processedItems = [];
      for (const item of items) {
        const stock = await tx.shopStock.findFirst({
          where: {
            shopId,
            flavorId: item.flavorId
          }
        });
        if (!stock) {
          throw new Error(`Flavor ${item.flavorName} not found at this shop`);
        }
        const itemCost = Number(stock.costPerUnit) * item.quantity;
        subtotal += itemCost;
        processedItems.push({
          stockId: stock.id,
          flavorId: stock.flavorId,
          flavorName: stock.flavorName,
          quantity: item.quantity,
          unit: item.unit,
          unitCost: stock.costPerUnit,
          totalCost: itemCost
        });
      }
      const orderNumber = generateNumber("PO");
      const newOrder = await tx.purchaseOrder.create({
        data: {
          shopId,
          orderNumber,
          clerkId,
          subtotal,
          shippingAmount: 0,
          // Would be calculated by logistics service
          totalAmount: subtotal,
          notes,
          priority,
          items: {
            create: processedItems.map((item) => ({
              stockId: item.stockId,
              flavorId: item.flavorId,
              flavorName: item.flavorName,
              quantity: item.quantity,
              unit: item.unit,
              unitCost: item.unitCost,
              totalCost: item.totalCost
            }))
          }
        },
        include: {
          items: true,
          shop: {
            select: {
              name: true,
              location: true
            }
          }
        }
      });
      return newOrder;
    });
    res.status(201).json({
      success: true,
      purchaseOrder,
      message: "Purchase order created successfully"
    });
    await sendAuditLog({
      eventType: "PURCHASE_ORDER_CREATED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: clerkId,
      details: {
        shopId,
        purchaseOrderId: purchaseOrder.id,
        orderNumber: purchaseOrder.orderNumber,
        items: purchaseOrder.items,
        totalAmount: purchaseOrder.totalAmount,
        priority
      }
    });
  } catch (error) {
    console.error("CreatePurchaseOrder error:", error);
    res.status(400).json({
      success: false,
      error: {
        code: "ORDER_CREATION_FAILED",
        message: getErrorMessage(error),
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getShopOrders = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { status, limit = 20, offset = 0 } = req.query;
    const where = { shopId };
    if (status) where.status = status;
    const [orders, totalCount] = await Promise.all([
      prisma3.purchaseOrder.findMany({
        where,
        include: {
          items: true
        },
        orderBy: { createdAt: "desc" },
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma3.purchaseOrder.count({ where })
    ]);
    res.json({
      success: true,
      orders,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    console.error("GetShopOrders error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting orders",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    const validStatuses = ["Pending", "Submitted", "Approved", "Processing", "Shipped", "Delivered", "Cancelled", "Rejected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: {
          code: "INVALID_STATUS",
          message: `Status must be one of: ${validStatuses.join(", ")}`
        }
      });
    }
    const order = await prisma3.purchaseOrder.update({
      where: { id: orderId },
      data: {
        status,
        updatedAt: /* @__PURE__ */ new Date()
      },
      include: {
        items: true
      }
    });
    res.json({
      success: true,
      order,
      message: "Order status updated successfully"
    });
    await sendAuditLog({
      eventType: "ORDER_STATUS_UPDATED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: req.user?.id,
      details: { orderId, status }
    });
  } catch (error) {
    console.error("UpdateOrderStatus error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating order status",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getOrders = async (req, res) => {
  try {
    const { status, shopId, clerkId, limit = 20, offset = 0 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (shopId) where.shopId = shopId;
    if (clerkId) where.clerkId = clerkId;
    const [orders, totalCount] = await Promise.all([
      prisma3.purchaseOrder.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: "desc" },
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma3.purchaseOrder.count({ where })
    ]);
    res.json({
      success: true,
      orders,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    console.error("GetOrders error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting orders",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await prisma3.purchaseOrder.findUnique({
      where: { id: orderId },
      include: { items: true, shop: { select: { name: true, location: true } } }
    });
    if (!order) {
      return res.status(404).json({
        success: false,
        error: { code: "ORDER_NOT_FOUND", message: "Order not found" }
      });
    }
    res.json({ success: true, order });
  } catch (error) {
    console.error("GetOrder error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting order",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var createOrder = async (req, res) => {
  try {
    const { shopId, items, clerkId, notes = "", priority = "Normal" } = req.body;
    if (!shopId) {
      return res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "shopId is required" }
      });
    }
    const purchaseOrder = await prisma3.$transaction(async (tx) => {
      let subtotal = 0;
      const processedItems = [];
      for (const item of items || []) {
        const stock = await tx.shopStock.findFirst({ where: { shopId, flavorId: item.flavorId } });
        if (!stock) {
          throw new Error(`Flavor ${item.flavorName || item.flavorId} not found at this shop`);
        }
        const itemCost = Number(stock.costPerUnit) * item.quantity;
        subtotal += itemCost;
        processedItems.push({
          stockId: stock.id,
          flavorId: stock.flavorId,
          flavorName: stock.flavorName,
          quantity: item.quantity,
          unit: item.unit,
          unitCost: stock.costPerUnit,
          totalCost: itemCost
        });
      }
      const orderNumber = generateNumber("PO");
      const newOrder = await tx.purchaseOrder.create({
        data: {
          shopId,
          orderNumber,
          clerkId,
          subtotal,
          shippingAmount: 0,
          totalAmount: subtotal,
          notes,
          priority,
          items: {
            create: processedItems.map((i) => ({
              stockId: i.stockId,
              flavorId: i.flavorId,
              flavorName: i.flavorName,
              quantity: i.quantity,
              unit: i.unit,
              unitCost: i.unitCost,
              totalCost: i.totalCost
            }))
          }
        },
        include: { items: true }
      });
      return newOrder;
    });
    res.status(201).json({ success: true, order: purchaseOrder, message: "Order created successfully" });
    await sendAuditLog({
      eventType: "ORDER_CREATED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: clerkId || req.user?.id,
      details: { shopId, orderId: purchaseOrder.id, orderNumber: purchaseOrder.orderNumber }
    });
    const totalAmount = Number(purchaseOrder.totalAmount || 0);
    const sagaItems = (purchaseOrder.items || []).map((i) => ({ flavorId: i.flavorId, quantity: Number(i.quantity) }));
    startOrderSaga({ orderId: purchaseOrder.id, shopId, totalAmount, items: sagaItems }).catch((err) => console.error("OrderSaga failed:", err));
  } catch (error) {
    console.error("CreateOrder error:", error);
    res.status(400).json({
      success: false,
      error: { code: "ORDER_CREATION_FAILED", message: getErrorMessage(error), details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0 }
    });
  }
};
var cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await prisma3.purchaseOrder.update({
      where: { id: orderId },
      data: { status: "Cancelled", updatedAt: /* @__PURE__ */ new Date() },
      include: { items: true }
    });
    res.status(200).json({ success: true, order, message: "Order cancelled" });
    await sendAuditLog({
      eventType: "ORDER_CANCELLED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: req.user?.id,
      details: { orderId }
    });
  } catch (error) {
    console.error("CancelOrder error:", error);
    res.status(500).json({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Error cancelling order", details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0 }
    });
  }
};
var chargePayment2 = async (req, res) => {
  try {
    const { amount, orderId, idempotencyKey } = req.body;
    if (typeof amount !== "number" || amount <= 0) {
      return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "amount must be > 0" } });
    }
    res.status(200).json({ success: true, charged: amount, orderId, idempotencyKey, paymentId: `pay_${Date.now()}` });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Payment error" } });
  }
};
var createReview = async (req, res) => {
  try {
    const {
      shopId,
      patronId,
      customerName,
      customerEmail,
      rating,
      title,
      comment,
      service,
      quality,
      cleanliness
    } = req.body;
    const review = await prisma3.review.create({
      data: {
        shopId,
        patronId,
        customerName,
        customerEmail,
        rating,
        title,
        comment,
        service,
        quality,
        cleanliness
      },
      include: {
        shop: {
          select: {
            name: true
          }
        }
      }
    });
    res.status(201).json({
      success: true,
      review,
      message: "Review submitted successfully"
    });
    await sendAuditLog({
      eventType: "REVIEW_SUBMITTED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: patronId,
      details: {
        shopId,
        reviewId: review.id,
        rating,
        isVerified: review.isVerified
      }
    });
  } catch (error) {
    console.error("CreateReview error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error creating review",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getShopReviews = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { limit = 20, offset = 0, minRating } = req.query;
    const where = { shopId };
    if (minRating) where.rating = { gte: Number(minRating) };
    const [reviews, totalCount, averageRating] = await Promise.all([
      prisma3.review.findMany({
        where,
        include: {
          shop: {
            select: {
              name: true
            }
          }
        },
        orderBy: { createdAt: "desc" },
        skip: Number(offset),
        take: Number(limit)
      }),
      prisma3.review.count({ where }),
      prisma3.review.aggregate({
        where: { shopId },
        _avg: { rating: true }
      })
    ]);
    res.json({
      success: true,
      reviews,
      shopId,
      averageRating: averageRating._avg.rating || 0,
      totalReviews: totalCount,
      pagination: {
        total: totalCount,
        limit: Number(limit),
        offset: Number(offset),
        hasMore: Number(offset) + Number(limit) < totalCount
      }
    });
  } catch (error) {
    console.error("GetShopReviews error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error getting reviews",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const updates = req.body;
    const review = await prisma3.review.update({
      where: { id: reviewId },
      data: {
        ...updates,
        updatedAt: /* @__PURE__ */ new Date()
      },
      include: {
        shop: {
          select: {
            name: true
          }
        }
      }
    });
    res.json({
      success: true,
      review,
      message: "Review updated successfully"
    });
    await sendAuditLog({
      eventType: "REVIEW_UPDATED",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      sourceService: "SalesService",
      userId: req.user?.id,
      details: { reviewId, updates }
    });
  } catch (error) {
    console.error("UpdateReview error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating review",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var healthCheck = (req, res) => {
  res.json({
    success: true,
    message: "Sales Service is healthy",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    version: "1.0.0"
  });
};

// src/middleware/auth.ts
import jwt from "jsonwebtoken";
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
        }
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
var isClerk = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required"
      }
    });
  }
  if (req.user.role !== "Clerk") {
    return res.status(403).json({
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "Access restricted to Clerk role"
      }
    });
  }
  next();
};
var isPatron = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required"
      }
    });
  }
  if (req.user.role !== "Patron") {
    return res.status(403).json({
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "Access restricted to Patron role"
      }
    });
  }
  next();
};

// src/middleware/validate.ts
import { ZodError } from "zod";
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

// src/schemas.ts
import { z } from "zod";
var createShopSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Shop name must be at least 2 characters"),
    location: z.string().min(5, "Location must be at least 5 characters"),
    address: z.string().optional(),
    phone: z.string().regex(/^\+?[\d\s\-\(\)]+$/, "Invalid phone number").optional(),
    email: z.string().email("Invalid email address").optional(),
    managerId: z.string().uuid("Invalid manager ID").optional(),
    hours: z.record(z.object({
      open: z.string().regex(/^\d{2}:\d{2}$/, "Hour must be in HH:MM format"),
      close: z.string().regex(/^\d{2}:\d{2}$/, "Hour must be in HH:MM format"),
      isClosed: z.boolean().optional()
    })).optional(),
    services: z.array(z.string()).optional(),
    capacity: z.number().int().min(1).max(1e3).optional()
  })
});
var updateShopSchema = z.object({
  params: z.object({
    shopId: z.string().uuid("Invalid shop ID")
  }),
  body: z.object({
    name: z.string().min(2).optional(),
    location: z.string().min(5).optional(),
    address: z.string().optional(),
    phone: z.string().regex(/^\+?[\d\s\-\(\)]+$/).optional(),
    email: z.string().email().optional(),
    managerId: z.string().uuid().optional(),
    hours: z.record(z.object({
      open: z.string().regex(/^\d{2}:\d{2}$/),
      close: z.string().regex(/^\d{2}:\d{2}$/),
      isClosed: z.boolean().optional()
    })).optional(),
    services: z.array(z.string()).optional(),
    capacity: z.number().int().min(1).max(1e3).optional(),
    status: z.enum(["Active", "Inactive", "Maintenance", "Closed"]).optional()
  })
});
var getShopSchema = z.object({
  params: z.object({
    shopId: z.string().uuid("Invalid shop ID")
  })
});
var deleteShopSchema = z.object({
  params: z.object({
    shopId: z.string().uuid("Invalid shop ID")
  })
});
var getShopMenuSchema = z.object({
  params: z.object({
    shopId: z.string().uuid("Invalid shop ID")
  })
});
var getShopInventorySchema = z.object({
  params: z.object({
    shopId: z.string().uuid("Invalid shop ID")
  })
});
var transactionItemSchema = z.object({
  flavorId: z.string().min(1, "Flavor ID is required"),
  flavorName: z.string().min(1, "Flavor name is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
  customizations: z.array(z.string()).optional()
});
var createPosTransactionSchema = z.object({
  params: z.object({
    shopId: z.string().uuid("Invalid shop ID")
  }),
  body: z.object({
    items: z.array(transactionItemSchema).min(1, "At least one item is required"),
    clerkId: z.string().min(1, "Clerk ID is required"),
    patronId: z.string().optional(),
    customerInfo: z.object({
      name: z.string().optional(),
      email: z.string().email().optional(),
      phone: z.string().optional()
    }).optional(),
    paymentMethod: z.enum(["cash", "card", "digital_wallet"]).optional(),
    discountAmount: z.number().min(0).optional(),
    taxRate: z.number().min(0).max(1).optional()
  })
});
var getShopTransactionsSchema = z.object({
  params: z.object({
    shopId: z.string().uuid("Invalid shop ID")
  }),
  query: z.object({
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    offset: z.string().regex(/^\d+$/).transform(Number).optional(),
    dateFrom: z.string().datetime().optional(),
    dateTo: z.string().datetime().optional()
  })
});
var purchaseOrderItemSchema = z.object({
  flavorId: z.string().min(1, "Flavor ID is required"),
  flavorName: z.string().min(1, "Flavor name is required"),
  quantity: z.number().positive("Quantity must be positive"),
  unit: z.string().min(1, "Unit is required")
});
var createPurchaseOrderSchema = z.object({
  params: z.object({
    shopId: z.string().uuid("Invalid shop ID")
  }),
  body: z.object({
    items: z.array(purchaseOrderItemSchema).min(1, "At least one item is required"),
    clerkId: z.string().min(1, "Clerk ID is required"),
    notes: z.string().optional(),
    priority: z.enum(["Low", "Normal", "High", "Urgent"]).optional()
  })
});
var getShopOrdersSchema = z.object({
  params: z.object({
    shopId: z.string().uuid("Invalid shop ID")
  }),
  query: z.object({
    status: z.string().optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    offset: z.string().regex(/^\d+$/).transform(Number).optional()
  })
});
var createReviewSchema = z.object({
  body: z.object({
    shopId: z.string().uuid("Invalid shop ID"),
    patronId: z.string().optional(),
    customerName: z.string().optional(),
    customerEmail: z.string().email().optional(),
    rating: z.number().int().min(1).max(5, "Rating must be between 1 and 5"),
    title: z.string().min(5).max(100).optional(),
    comment: z.string().min(10).max(1e3).optional(),
    service: z.number().int().min(1).max(5).optional(),
    quality: z.number().int().min(1).max(5).optional(),
    cleanliness: z.number().int().min(1).max(5).optional()
  })
});
var getShopReviewsSchema = z.object({
  params: z.object({
    shopId: z.string().uuid("Invalid shop ID")
  }),
  query: z.object({
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
    offset: z.string().regex(/^\d+$/).transform(Number).optional(),
    minRating: z.string().regex(/^[1-5]$/).transform(Number).optional()
  })
});

// src/routes/sales.routes.ts
var router = Router();
router.get("/shops", getAllShops);
router.get("/shops/:shopId", validate(getShopSchema), getShop);
router.get("/shops/:shopId/menu", validate(getShopMenuSchema), getShopMenu);
router.get("/shops/:shopId/reviews", getShopReviews);
router.get("/shops/:shopId/analytics", isAuthenticated, getShopAnalytics);
router.put("/shops/:shopId/inventory", isAuthenticated, isClerk, updateShopStock);
router.put("/orders/:orderId/status", isAuthenticated, isClerk, updateOrderStatus);
router.put("/reviews/:reviewId", isAuthenticated, updateReview);
router.post("/feedback", isAuthenticated, isPatron, validate(createReviewSchema), createReview);
router.post("/shops", isAuthenticated, isExecutive, validate(createShopSchema), createShop);
router.put("/shops/:shopId", isAuthenticated, isExecutive, validate(updateShopSchema), updateShop);
router.delete("/shops/:shopId", isAuthenticated, isExecutive, validate(deleteShopSchema), deleteShop);
router.get("/shops/:shopId/inventory", isAuthenticated, isClerk, validate(getShopInventorySchema), getShopInventory);
router.post("/shops/:shopId/pos-transactions", isAuthenticated, isClerk, validate(createPosTransactionSchema), createPosTransaction);
router.get("/shops/:shopId/transactions", isAuthenticated, isClerk, validate(getShopTransactionsSchema), getShopTransactions);
router.post("/shops/:shopId/purchase-orders", isAuthenticated, isClerk, validate(createPurchaseOrderSchema), createPurchaseOrder);
router.get("/shops/:shopId/orders", isAuthenticated, isClerk, validate(getShopOrdersSchema), getShopOrders);
router.post("/reviews", isAuthenticated, isPatron, validate(createReviewSchema), createReview);
router.get("/orders", isAuthenticated, getOrders);
router.get("/orders/:orderId", isAuthenticated, getOrder);
router.post("/orders", isAuthenticated, isClerk, createOrder);
router.delete("/orders/:orderId", isAuthenticated, isClerk, cancelOrder);
router.post("/payments/charge", isAuthenticated, isClerk, chargePayment2);
router.get("/health", healthCheck);
var sales_routes_default = router;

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
var posTransactionLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  max: 30,
  message: "Too many transaction requests from this IP, please try again after 15 minutes"
});
var feedbackLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1e3,
  // 1 hour
  max: 10,
  message: "Too many feedback submissions from this IP, please try again after 1 hour"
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
var app = express();
var port = process.env.PORT || 3004;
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
      "http://localhost:3003",
      // Inventory service (if needed)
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
    message: "EisLagger Sales Service is running!",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    version: "1.0.0",
    endpoints: [
      "GET /api/v1/sales/shops",
      "POST /api/v1/sales/shops",
      "GET /api/v1/sales/shops/:shopId",
      "PUT /api/v1/sales/shops/:shopId",
      "DELETE /api/v1/sales/shops/:shopId",
      "GET /api/v1/sales/shops/:shopId/menu",
      "GET /api/v1/sales/shops/:shopId/inventory",
      "POST /api/v1/sales/shops/:shopId/pos-transactions",
      "POST /api/v1/sales/shops/:shopId/purchase-orders",
      "GET /api/v1/sales/shops/:shopId/transactions",
      "GET /api/v1/sales/shops/:shopId/orders",
      "GET /api/v1/sales/shops/:shopId/reviews",
      "POST /api/v1/sales/feedback",
      "GET /api/v1/sales/health"
    ]
  });
});
app.use("/api/v1/sales", sales_routes_default);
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
    await connectProducer();
    console.log("\u2705 Kafka Producer is ready.");
    await startInventoryConsumer();
    const server = app.listen(port, () => {
      console.log(
        `\u{1F680} EisLagger Sales Service listening at http://localhost:${port}`
      );
      console.log(`\u{1F4CB} Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(
        `\u{1F4CA} Kafka Brokers: ${process.env.KAFKA_BROKERS ? "Configured" : "Not configured"}`
      );
    });
    const shutdown = async () => {
      console.log("\u{1F6D1} Shutting down Sales Service gracefully...");
      server.close(async () => {
        await stopInventoryConsumer();
        await disconnectProducer();
        console.log("\u2705 Kafka Producer disconnected.");
        process.exit(0);
      });
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("\u274C Failed to start Sales Service:", error);
    process.exit(1);
  }
};
startServer();
//# sourceMappingURL=index.js.map
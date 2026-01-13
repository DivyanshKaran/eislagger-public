import { Router } from "express";
import {
  getAllShops,
  createShop,
  getShop,
  updateShop,
  deleteShop,
  getShopMenu,
  getShopInventory,
  createPosTransaction,
  getShopTransactions,
  createPurchaseOrder,
  getShopOrders,
  createReview,
  getShopReviews,
  healthCheck,
  getShopAnalytics,
  updateShopStock,
  updateOrderStatus,
  updateReview,
  // Newly added order handlers
  getOrders,
  getOrder,
  createOrder,
  cancelOrder,
  chargePayment,
} from "../controllers/sales.controller";
import { isAuthenticated } from "../middleware/auth";
import { isClerk, isPatron, isExecutive } from "../middleware/roleCheck";
import { validate } from "../middleware/validate";
import {
  createShopSchema,
  updateShopSchema,
  getShopSchema,
  deleteShopSchema,
  getShopMenuSchema,
  getShopInventorySchema,
  createPosTransactionSchema,
  getShopTransactionsSchema,
  createPurchaseOrderSchema,
  getShopOrdersSchema,
  createReviewSchema,
} from "../schemas";

const router = Router();

// --- PUBLIC ROUTES ---

/**
 * @route   GET /shops
 * @desc    Get all shops (public access)
 * @access  Public
 */
router.get("/shops", getAllShops);

/**
 * @route   GET /shops/:shopId
 * @desc    Get shop details (public access)
 * @access  Public
 */
router.get("/shops/:shopId", validate(getShopSchema), getShop);

/**
 * @route   GET /shops/:shopId/menu
 * @desc    Get shop menu for customers
 * @access  Public
 */
router.get("/shops/:shopId/menu", validate(getShopMenuSchema), getShopMenu);

/**
 * @route   GET /shops/:shopId/reviews
 * @desc    Get shop reviews
 * @access  Public
 */
router.get("/shops/:shopId/reviews", getShopReviews);

/**
 * @route   GET /shops/:shopId/analytics
 * @desc    Get shop performance metrics
 * @access  Private (Manager+)
 */
router.get("/shops/:shopId/analytics", isAuthenticated, getShopAnalytics);

/**
 * @route   PUT /shops/:shopId/inventory
 * @desc    Update inventory levels
 * @access  Private (Clerk+)
 */
router.put("/shops/:shopId/inventory", isAuthenticated, isClerk, updateShopStock);

/**
 * @route   PUT /orders/:orderId/status
 * @desc    Update order status
 * @access  Private (Clerk+)
 */
router.put("/orders/:orderId/status", isAuthenticated, isClerk, updateOrderStatus);

/**
 * @route   PUT /reviews/:reviewId
 * @desc    Update/delete review
 * @access  Private (Manager/Patron)
 */
router.put("/reviews/:reviewId", isAuthenticated, updateReview);

/**
 * @route   POST /feedback
 * @desc    Submit feedback/feedback (alternative route)
 * @access  Private (Patron)
 */
router.post("/feedback", isAuthenticated, isPatron, validate(createReviewSchema), createReview);

// --- EXECUTIVE ROUTES ---

/**
 * @route   POST /shops
 * @desc    Create new shop (Executive only)
 * @access  Private (Executive)
 */
router.post("/shops", isAuthenticated, isExecutive, validate(createShopSchema), createShop);

/**
 * @route   PUT /shops/:shopId
 * @desc    Update shop (Executive only)
 * @access  Private (Executive)
 */
router.put("/shops/:shopId", isAuthenticated, isExecutive, validate(updateShopSchema), updateShop);

/**
 * @route   DELETE /shops/:shopId
 * @desc    Delete shop (Executive only)
 * @access  Private (Executive)
 */
router.delete("/shops/:shopId", isAuthenticated, isExecutive, validate(deleteShopSchema), deleteShop);

// --- CLERK ROUTES ---

/**
 * @route   GET /shops/:shopId/inventory
 * @desc    Get shop inventory (Clerk only)
 * @access  Private (Clerk)
 */
router.get("/shops/:shopId/inventory", isAuthenticated, isClerk, validate(getShopInventorySchema), getShopInventory);

/**
 * @route   POST /shops/:shopId/pos-transactions
 * @desc    Process POS transaction (Clerk only)
 * @access  Private (Clerk)
 */
router.post("/shops/:shopId/pos-transactions", isAuthenticated, isClerk, validate(createPosTransactionSchema), createPosTransaction);

/**
 * @route   GET /shops/:shopId/transactions
 * @desc    Get shop transactions (Clerk only)
 * @access  Private (Clerk)
 */
router.get("/shops/:shopId/transactions", isAuthenticated, isClerk, validate(getShopTransactionsSchema), getShopTransactions);

/**
 * @route   POST /shops/:shopId/purchase-orders
 * @desc    Create purchase order (Clerk only)
 * @access  Private (Clerk)
 */
router.post("/shops/:shopId/purchase-orders", isAuthenticated, isClerk, validate(createPurchaseOrderSchema), createPurchaseOrder);

/**
 * @route   GET /shops/:shopId/orders
 * @desc    Get shop purchase orders (Clerk only)
 * @access  Private (Clerk)
 */
router.get("/shops/:shopId/orders", isAuthenticated, isClerk, validate(getShopOrdersSchema), getShopOrders);

// --- PATRON ROUTES ---

/**
 * @route   POST /reviews
 * @desc    Submit review/feedback (Patron only)
 * @access  Private (Patron)
 */
router.post("/reviews", isAuthenticated, isPatron, validate(createReviewSchema), createReview);

// --- ORDERS (GLOBAL) ---

/**
 * @route   GET /orders
 * @desc    List purchase orders with filters
 * @access  Private (Authenticated)
 */
router.get("/orders", isAuthenticated, getOrders);

/**
 * @route   GET /orders/:orderId
 * @desc    Get order details
 * @access  Private (Authenticated)
 */
router.get("/orders/:orderId", isAuthenticated, getOrder);

/**
 * @route   POST /orders
 * @desc    Create purchase order (global entrypoint)
 * @access  Private (Clerk)
 */
router.post("/orders", isAuthenticated, isClerk, createOrder);

/**
 * @route   DELETE /orders/:orderId
 * @desc    Cancel order (soft cancel)
 * @access  Private (Clerk)
 */
router.delete("/orders/:orderId", isAuthenticated, isClerk, cancelOrder);

// --- Payments (stub for Saga) ---
router.post("/payments/charge", isAuthenticated, isClerk, chargePayment);

// --- SYSTEM ROUTES ---

/**
 * @route   GET /health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get("/health", healthCheck);

export default router;
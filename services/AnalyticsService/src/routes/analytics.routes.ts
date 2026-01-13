import express from "express";
import * as analyticsController from "../controllers/analytics.controller";
import { isAuthenticated } from "../middleware/auth";

const router = express.Router();

// Dashboard Data Routes
router.get('/dashboard/:role', analyticsController.getRoleSpecificDashboard);
router.get('/dashboard/kpis', analyticsController.getKPIMetrics);
router.get('/dashboard/real-time', analyticsController.getRealTimeDashboard);

// Sales Analytics Routes
router.get('/sales', analyticsController.getSalesAnalytics);
router.get('/sales/trends', analyticsController.getSalesTrends);
router.get('/sales/products', analyticsController.getProductPerformance);
router.get('/revenue', analyticsController.getRevenueAnalytics);

// Inventory Analytics Routes
router.get('/inventory', analyticsController.getInventoryAnalytics);
router.get('/inventory/turnover', analyticsController.getInventoryTurnover);
router.get('/inventory/waste', analyticsController.getWasteAnalysis);
router.get('/suppliers', analyticsController.getSupplierPerformance);

// Location Analytics Routes
router.get('/locations', analyticsController.getLocationAnalytics);
router.get('/locations/map', analyticsController.getLocationMapData);
router.get('/locations/heatmap', analyticsController.getLocationHeatmap);

// Custom Reports Routes
router.post('/reports/generate', isAuthenticated, analyticsController.generateCustomReport);
router.get('/reports/:reportId', isAuthenticated, analyticsController.getReport);
router.post('/reports/schedule', isAuthenticated, analyticsController.scheduleReport);
router.get('/reports/scheduled', isAuthenticated, analyticsController.getScheduledReports);

export default router;

// --- Compatibility endpoints for frontend integration ---

// GET /analytics → map to sales analytics summary
router.get('/analytics', analyticsController.getSalesAnalytics);

// GET /kpis → map to dashboard KPIs
router.get('/kpis', analyticsController.getKPIMetrics);

// GET /charts → map to sales trends (uses query period/metrics)
router.get('/charts', analyticsController.getSalesTrends);

// GET /dashboard → map to role-specific dashboard using ?role=<role>
router.get('/dashboard', (req, res, next) => {
  // Attach default role if not provided
  if (!req.query.role) {
    // default to 'executive' to keep a consistent shape
    (req as any).params = { role: 'executive' };
  } else {
    (req as any).params = { role: String(req.query.role) };
  }
  return analyticsController.getRoleSpecificDashboard(req as any, res as any);
});


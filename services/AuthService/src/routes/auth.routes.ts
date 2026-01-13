import { Router } from "express";
import { validate } from "../middleware/validate";
import { isAuthenticated } from "../middleware/auth";
import { isAdmin } from "../middleware/isAdmin";
import {
  registerSchema,
  loginSchema,
  updateUserRoleSchema,
  updateProfileSchema,
  changePasswordSchema,
} from "../schemas";
import authController from "../controller/auth.controller";
import {
  loginLimiter,
  registerLimiter,
  passwordResetLimiter,
  authApiLimiter,
  adminApiLimiter,
} from "../middleware/rateLimiter";

const router = Router();

// Public Routes with strict rate limiting
router.post("/register", registerLimiter, validate(registerSchema), authController.register);
router.post("/login", loginLimiter, validate(loginSchema), authController.login);
router.post("/forgot-password", passwordResetLimiter, authController.forgotPassword);

// Protected Routes with moderate rate limiting
router.post("/logout", authApiLimiter, isAuthenticated, authController.logout);
router.get("/me", authApiLimiter, isAuthenticated, authController.getMe);
router.post("/verify", authApiLimiter, isAuthenticated, authController.verifyToken);
router.post("/refresh", authApiLimiter, isAuthenticated, authController.refreshToken);
router.post("/reset-password", passwordResetLimiter, authController.resetPassword);
router.put("/profile", authApiLimiter, isAuthenticated, validate(updateProfileSchema), authController.updateProfile);
router.put("/change-password", authApiLimiter, isAuthenticated, validate(changePasswordSchema), authController.changePassword);

// Admin Routes with strict rate limiting
router.get("/users", adminApiLimiter, isAuthenticated, isAdmin, authController.getAllUsers);
router.put("/users/:userId/role", adminApiLimiter, isAuthenticated, isAdmin, validate(updateUserRoleSchema), authController.updateUserRole);
router.delete("/users/:userId", adminApiLimiter, isAuthenticated, isAdmin, authController.deleteUser);

// Health Check
router.get("/health", (req, res) =>
  res.status(200).json({
    success: true,
    status: "Operational",
    timestamp: new Date().toISOString(),
    version: "1.0.0"
  })
);

export default router;


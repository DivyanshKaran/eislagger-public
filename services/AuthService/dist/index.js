// src/index.ts
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import hpp from "hpp";

// src/routes/auth.routes.ts
import { Router } from "express";

// src/middleware/validate.ts
var validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request data",
        issues: result.error.format()
      }
    });
  }
  next();
};

// src/middleware/auth.ts
import jwt from "jsonwebtoken";
if (!process.env.JWT_SECRET) {
  throw new Error(
    "SECURITY ERROR: JWT_SECRET environment variable is not set. Application cannot start."
  );
}
var JWT_SECRET = process.env.JWT_SECRET;
var isAuthenticated = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication token required"
      }
    });
  }
  const token = authHeader.split(" ")[1];
  try {
    const user = jwt.verify(token, JWT_SECRET);
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: {
        code: "INVALID_TOKEN",
        message: "Invalid or expired token"
      }
    });
  }
};

// src/middleware/isAdmin.ts
var isAdmin = (req, res, next) => {
  if (req.user?.role === "Executive") {
    next();
  } else {
    return res.status(403).json({
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "Admin access required"
      }
    });
  }
};

// src/schemas.ts
import { z } from "zod";
var registerSchema = z.object({
  fullName: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  role: z.string().optional()
});
var loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(1, { message: "Password is required" })
});
var updateUserRoleSchema = z.object({
  role: z.enum(["Executive", "Manufacturer", "Clerk", "Patron"])
});
var updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().optional()
});
var changePasswordSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string().min(6)
});

// src/controller/auth.controller.ts
import bcrypt from "bcryptjs";
import jwt2 from "jsonwebtoken";

// src/prisma.ts
import { PrismaClient } from "@prisma/client";
var prisma = new PrismaClient();
var prisma_default = prisma;

// src/controller/auth.controller.ts
if (!process.env.JWT_SECRET) {
  throw new Error(
    "SECURITY ERROR: JWT_SECRET environment variable is not set. Application cannot start."
  );
}
if (!process.env.REFRESH_SECRET) {
  throw new Error(
    "SECURITY ERROR: REFRESH_SECRET environment variable is not set. Application cannot start."
  );
}
var JWT_SECRET2 = process.env.JWT_SECRET;
var REFRESH_SECRET = process.env.REFRESH_SECRET;
var getErrorMessage = (error) => {
  if (error instanceof Error) return error.message;
  return String(error);
};
var createToken = (userId, role) => {
  return jwt2.sign({ id: userId, role }, JWT_SECRET2, { expiresIn: "24h" });
};
var register = async (req, res) => {
  try {
    const { fullName: name, email, password, role } = req.body;
    const existingUser = await prisma_default.user.findUnique({
      where: { email }
    });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: {
          code: "USER_EXISTS",
          message: "User with this email already exists"
        }
      });
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await prisma_default.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        role,
        // Default role
        profile: {
          create: {
            name
          }
        }
      },
      include: {
        profile: true
      }
    });
    const token = createToken(user.id, user.role);
    const userResponse = {
      id: user.id,
      email: user.email,
      fullName: user.profile?.fullName,
      role: user.role,
      createdAt: user.createdAt
    };
    res.status(201).json({
      success: true,
      user: userResponse,
      token,
      expiresIn: "24h",
      message: "User registered successfully"
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error registering user",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma_default.user.findUnique({
      where: { email },
      include: {
        profile: true
      }
    });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password"
        }
      });
    }
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password"
        }
      });
    }
    const token = createToken(user.id, user.role);
    const userResponse = {
      id: user.id,
      email: user.email,
      fullName: user.profile?.fullName,
      role: user.role
    };
    res.json({
      success: true,
      user: userResponse,
      token,
      expiresIn: "24h",
      message: "Login successful"
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error logging in",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getMe = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Authentication token required"
        }
      });
    }
    const user = await prisma_default.user.findUnique({
      where: { id: userId },
      include: {
        profile: true
      }
    });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: "USER_NOT_FOUND",
          message: "User not found"
        }
      });
    }
    const userResponse = {
      id: user.id,
      email: user.email,
      fullName: user.profile?.fullName,
      role: user.role,
      createdAt: user.createdAt
    };
    res.json({
      success: true,
      user: userResponse
    });
  } catch (error) {
    console.error("GetMe error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error fetching user profile",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var logout = async (req, res) => {
  try {
    res.json({
      success: true,
      message: "Logout successful"
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error logging out",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var verifyToken = async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user,
      message: "Token is valid"
    });
  } catch (error) {
    console.error("VerifyToken error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error verifying token",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var refreshToken = async (req, res) => {
  try {
    const token = createToken(req.user.id, req.user.role);
    res.json({
      success: true,
      token,
      expiresIn: "24h",
      message: "Token refreshed successfully"
    });
  } catch (error) {
    console.error("RefreshToken error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error refreshing token",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var forgotPassword = async (req, res) => {
  try {
    res.json({
      success: true,
      message: "Password reset functionality coming soon"
    });
  } catch (error) {
    console.error("ForgotPassword error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error processing password reset",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var resetPassword = async (req, res) => {
  try {
    res.json({
      success: true,
      message: "Password reset functionality coming soon"
    });
  } catch (error) {
    console.error("ResetPassword error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error resetting password",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { fullName: name, phone } = req.body;
    const user = await prisma_default.user.update({
      where: { id: userId },
      data: {
        profile: {
          update: {
            ...name && { name },
            ...phone && { phoneNumber: phone }
          }
        }
      },
      include: {
        profile: true
      }
    });
    const userResponse = {
      id: user.id,
      email: user.email,
      fullName: user.profile?.fullName,
      role: user.role,
      phone: user.profile?.phoneNumber
    };
    res.json({
      success: true,
      user: userResponse,
      message: "Profile updated successfully"
    });
  } catch (error) {
    console.error("UpdateProfile error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating profile",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var changePassword = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { currentPassword, newPassword } = req.body;
    const user = await prisma_default.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: "USER_NOT_FOUND", message: "User not found" }
      });
    }
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        error: {
          code: "INVALID_CURRENT_PASSWORD",
          message: "Current password is incorrect"
        }
      });
    }
    const newHash = await bcrypt.hash(newPassword, 12);
    await prisma_default.user.update({
      where: { id: userId },
      data: { passwordHash: newHash }
    });
    res.json({ success: true, message: "Password changed successfully" });
  } catch (error) {
    console.error("ChangePassword error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error changing password",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var getAllUsers = async (req, res) => {
  try {
    const { limit = 20, offset = 0, role } = req.query;
    const where = {};
    if (role) {
      where.role = role;
    }
    const users = await prisma_default.user.findMany({
      where,
      include: {
        profile: true
      },
      skip: Number(offset),
      take: Number(limit),
      orderBy: { createdAt: "desc" }
    });
    const userResponse = users.map((user) => ({
      id: user.id,
      email: user.email,
      fullName: user.profile?.fullName,
      role: user.role,
      createdAt: user.createdAt
    }));
    res.json({
      success: true,
      users: userResponse,
      pagination: {
        limit: Number(limit),
        offset: Number(offset),
        hasMore: users.length === Number(limit)
      }
    });
  } catch (error) {
    console.error("GetAllUsers error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error fetching users",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    const user = await prisma_default.user.update({
      where: { id: userId },
      data: { role }
    });
    res.json({
      success: true,
      message: "User role updated successfully",
      user: { id: user.id, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error("UpdateUserRole error:", error);
    res.status(500).json({
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: "Error updating user role",
        details: process.env.NODE_ENV === "development" ? getErrorMessage(error) : void 0
      }
    });
  }
};
var deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    await prisma_default.user.delete({ where: { id: userId } });
    res.status(204).json({ success: true, message: "User deleted" });
  } catch (error) {
    console.error("DeleteUser error:", error);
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
var auth_controller_default = {
  register,
  login,
  logout,
  getMe,
  verifyToken,
  refreshToken,
  forgotPassword,
  resetPassword,
  updateProfile,
  changePassword,
  getAllUsers,
  updateUserRole,
  deleteUser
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
    // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false,
    // Disable the `X-RateLimit-*` headers
    skipSuccessfulRequests: options.skipSuccessfulRequests || false
  };
  if (redisClient.isOpen) {
    return rateLimit({
      ...baseConfig,
      store: new RedisStore({
        // @ts-ignore - Types may not match but this works
        sendCommand: (...args) => redisClient.sendCommand(args)
      })
    });
  } else {
    console.warn("\u26A0\uFE0F  Using in-memory rate limiting - not suitable for production with multiple instances!");
    return rateLimit(baseConfig);
  }
};
var loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 5,
  message: "Too many login attempts from this IP, please try again after 15 minutes",
  skipSuccessfulRequests: true
  // Don't count successful logins
});
var registerLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1e3,
  // 1 hour
  max: 3,
  message: "Too many registration attempts from this IP, please try again after 1 hour"
});
var passwordResetLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1e3,
  // 1 hour
  max: 3,
  message: "Too many password reset requests from this IP, please try again after 1 hour"
});
var authApiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 100,
  message: "Too many requests from this IP, please try again after 15 minutes"
});
var publicApiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 200,
  message: "Too many requests from this IP, please try again after 15 minutes"
});
var adminApiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 30,
  message: "Too many admin requests from this IP, please try again after 15 minutes"
});

// src/routes/auth.routes.ts
var router = Router();
router.post("/register", registerLimiter, validate(registerSchema), auth_controller_default.register);
router.post("/login", loginLimiter, validate(loginSchema), auth_controller_default.login);
router.post("/forgot-password", passwordResetLimiter, auth_controller_default.forgotPassword);
router.post("/logout", authApiLimiter, isAuthenticated, auth_controller_default.logout);
router.get("/me", authApiLimiter, isAuthenticated, auth_controller_default.getMe);
router.post("/verify", authApiLimiter, isAuthenticated, auth_controller_default.verifyToken);
router.post("/refresh", authApiLimiter, isAuthenticated, auth_controller_default.refreshToken);
router.post("/reset-password", passwordResetLimiter, auth_controller_default.resetPassword);
router.put("/profile", authApiLimiter, isAuthenticated, validate(updateProfileSchema), auth_controller_default.updateProfile);
router.put("/change-password", authApiLimiter, isAuthenticated, validate(changePasswordSchema), auth_controller_default.changePassword);
router.get("/users", adminApiLimiter, isAuthenticated, isAdmin, auth_controller_default.getAllUsers);
router.put("/users/:userId/role", adminApiLimiter, isAuthenticated, isAdmin, validate(updateUserRoleSchema), auth_controller_default.updateUserRole);
router.delete("/users/:userId", adminApiLimiter, isAuthenticated, isAdmin, auth_controller_default.deleteUser);
router.get(
  "/health",
  (req, res) => res.status(200).json({
    success: true,
    status: "Operational",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    version: "1.0.0"
  })
);
var auth_routes_default = router;

// src/index.ts
dotenv.config();
var requiredEnvVars = ["JWT_SECRET", "REFRESH_SECRET", "DATABASE_URL"];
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
var port = process.env.PORT || 3002;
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
      // 1 year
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
      "http://localhost:3003",
      // Inventory service
      "http://localhost:3004",
      // Sales service
      "http://localhost:3005",
      // Communications service
      "http://localhost:3006"
      // Analytics service
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(publicApiLimiter);
app.use((req, res, next) => {
  console.log(`${(/* @__PURE__ */ new Date()).toISOString()} - ${req.method} ${req.path}`);
  next();
});
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "EisLagger Auth Service is running!",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    version: "1.0.0",
    endpoints: [
      "POST /api/v1/auth/register",
      "POST /api/v1/auth/login",
      "POST /api/v1/auth/logout",
      "GET /api/v1/auth/me",
      "POST /api/v1/auth/verify",
      "POST /api/v1/auth/refresh",
      "POST /api/v1/auth/forgot-password",
      "POST /api/v1/auth/reset-password",
      "PUT /api/v1/auth/profile",
      "PUT /api/v1/auth/change-password",
      "GET /api/v1/auth/users",
      "PUT /api/v1/auth/users/:userId/role",
      "DELETE /api/v1/auth/users/:userId"
    ]
  });
});
app.use("/api/v1/auth", auth_routes_default);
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
var startServer = () => {
  const server = app.listen(port, () => {
    console.log(`EisLagger Auth Service listening at http://localhost:${port}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    console.log(
      `JWT Secret: ${process.env.JWT_SECRET ? "Configured" : "Not configured"}`
    );
    console.log(
      `Database: ${process.env.DATABASE_URL ? "Configured" : "Not configured"}`
    );
  });
  const shutdown = () => {
    console.log("\u{1F6D1} Shutting down Auth Service gracefully...");
    server.close(() => {
      console.log("\u2705 Auth Service disconnected.");
      process.exit(0);
    });
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};
startServer();
//# sourceMappingURL=index.js.map
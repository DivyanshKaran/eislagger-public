import rateLimit from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import { createClient } from "redis";

// Redis client for distributed rate limiting
const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

redisClient.connect().catch((err) => {
  console.error("Redis connection error for rate limiting:", err);
  console.warn("⚠️  Falling back to in-memory rate limiting (not suitable for production!)");
});

redisClient.on("error", (err) => {
  console.error("Redis client error:", err);
});

// Helper to create rate limiter with Redis fallback
const createRateLimiter = (options: {
  windowMs: number;
  max: number;
  message: string;
}) => {
  const baseConfig = {
    windowMs: options.windowMs,
    max: options.max,
    message: {
      success: false,
      error: {
        code: "RATE_LIMIT_EXCEEDED",
        message: options.message,
      },
      timestamp: new Date().toISOString(),
    },
    standardHeaders: true,
    legacyHeaders: false,
  };

  if (redisClient.isOpen) {
    return rateLimit({
      ...baseConfig,
      store: new RedisStore({
        // @ts-ignore
        sendCommand: (...args: string[]) => redisClient.sendCommand(args),
      }),
    });
  } else {
    console.warn("⚠️  Using in-memory rate limiting - not suitable for production with multiple instances!");
    return rateLimit(baseConfig);
  }
};

// General admin API rate limiter
// 100 requests per minute per IP (matches existing limit but with Redis)
export const adminApiLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  message: "Too many requests from this IP, please try again after 1 minute",
});

// Strict rate limiter for sensitive admin operations
// 30 requests per 15 minutes per IP
export const adminStrictLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  message: "Too many sensitive operations from this IP, please try again after 15 minutes",
});

// User management operations limiter
// 50 requests per 15 minutes per IP
export const userManagementLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: "Too many user management requests from this IP, please try again after 15 minutes",
});

// System configuration limiter
// 20 requests per 15 minutes per IP
export const configLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many configuration requests from this IP, please try again after 15 minutes",
});

export { redisClient };

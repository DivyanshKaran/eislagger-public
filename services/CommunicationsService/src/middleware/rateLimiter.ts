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

// General API rate limiter
// 100 requests per 15 minutes per IP
export const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: "Too many requests from this IP, please try again after 15 minutes",
});

// Chat message rate limiter
// 60 messages per minute per IP (prevent spam)
export const messageLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 60,
  message: "Too many messages sent, please slow down",
});

// Email sending rate limiter
// 10 emails per hour per IP
export const emailLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: "Too many emails sent from this IP, please try again after 1 hour",
});

// File upload rate limiter
// 20 uploads per 15 minutes per IP
export const uploadLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many file uploads from this IP, please try again after 15 minutes",
});

// Notification creation rate limiter
// 50 notifications per 15 minutes per IP
export const notificationLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: "Too many notification requests from this IP, please try again after 15 minutes",
});

export { redisClient };

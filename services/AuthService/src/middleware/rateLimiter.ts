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

// Check if Redis is available
const isRedisAvailable = async (): Promise<boolean> => {
  try {
    await redisClient.ping();
    return true;
  } catch {
    return false;
  }
};

// Helper to create rate limiter with Redis fallback
const createRateLimiter = (options: {
  windowMs: number;
  max: number;
  message: string;
  skipSuccessfulRequests?: boolean;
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
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    skipSuccessfulRequests: options.skipSuccessfulRequests || false,
  };

  // Use Redis store if available, otherwise use memory store
  if (redisClient.isOpen) {
    return rateLimit({
      ...baseConfig,
      store: new RedisStore({
        // @ts-ignore - Types may not match but this works
        sendCommand: (...args: string[]) => redisClient.sendCommand(args),
      }),
    });
  } else {
    console.warn("⚠️  Using in-memory rate limiting - not suitable for production with multiple instances!");
    return rateLimit(baseConfig);
  }
};

// Strict rate limiter for login attempts
// 5 attempts per 15 minutes per IP
export const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: "Too many login attempts from this IP, please try again after 15 minutes",
  skipSuccessfulRequests: true, // Don't count successful logins
});

// Strict rate limiter for registration
// 3 attempts per hour per IP
export const registerLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: "Too many registration attempts from this IP, please try again after 1 hour",
});

// Strict rate limiter for password reset requests
// 3 attempts per hour per IP
export const passwordResetLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: "Too many password reset requests from this IP, please try again after 1 hour",
});

// Medium rate limiter for general authenticated endpoints
// 100 requests per 15 minutes per IP
export const authApiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: "Too many requests from this IP, please try again after 15 minutes",
});

// Lenient rate limiter for public/health check endpoints
// 200 requests per 15 minutes per IP
export const publicApiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: "Too many requests from this IP, please try again after 15 minutes",
});

// Very strict rate limiter for admin operations
// 30 requests per 15 minutes per IP
export const adminApiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  message: "Too many admin requests from this IP, please try again after 15 minutes",
});

// Export Redis client for cleanup
export { redisClient };

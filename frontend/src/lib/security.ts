/**
 * Security utilities for token validation and CSRF protection
 */

import { jwtVerify, SignJWT } from "jose";

// JWT Configuration - lazy load to avoid build-time errors
function getSecret(): Uint8Array {
  const JWT_SECRET =
    process.env.JWT_SECRET || "dev-only-secret-replace-immediately";

  if (!process.env.JWT_SECRET && typeof window !== "undefined") {
    console.error(
      "SECURITY WARNING: JWT_SECRET environment variable is not set."
    );
  }

  return new TextEncoder().encode(JWT_SECRET);
}

export interface TokenPayload {
  userId: string;
  role: string;
  email?: string;
  exp?: number;
}

/**
 * Verify JWT token
 * Note: In production, this should be done server-side only
 */
export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    // Validate that payload has required fields
    if (
      payload &&
      typeof payload === "object" &&
      "userId" in payload &&
      "role" in payload
    ) {
      return payload as unknown as TokenPayload;
    }
    return null;
  } catch (error) {
    console.error("Token verification failed:", error);
    return null;
  }
}

/**
 * Check if token is expired
 */
export function isTokenExpired(token: string): boolean {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return true;

    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));

    if (!payload.exp) return false;

    // Check if token is expired (with 30 second buffer)
    return Date.now() >= payload.exp * 1000 - 30000;
  } catch {
    return true;
  }
}

/**
 * Generate CSRF token
 */
export function generateCSRFToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join(
    ""
  );
}

/**
 * Validate CSRF token
 */
export function validateCSRFToken(token: string, storedToken: string): boolean {
  if (!token || !storedToken) return false;
  return token === storedToken;
}

/**
 * Rate limiting state (client-side)
 */
interface RateLimitState {
  attempts: number;
  firstAttempt: number;
  blockedUntil: number | null;
}

const rateLimitStore = new Map<string, RateLimitState>();

/**
 * Check rate limit for an action
 * @param key - Unique key for the action (e.g., 'login:user@email.com')
 * @param maxAttempts - Maximum attempts allowed
 * @param windowMs - Time window in milliseconds
 * @returns true if rate limit exceeded
 */
export function isRateLimited(
  key: string,
  maxAttempts: number = 5,
  windowMs: number = 15 * 60 * 1000 // 15 minutes
): boolean {
  const now = Date.now();
  const state = rateLimitStore.get(key);

  // Check if currently blocked
  if (state?.blockedUntil && now < state.blockedUntil) {
    return true;
  }

  // No previous attempts or window expired
  if (!state || now - state.firstAttempt > windowMs) {
    rateLimitStore.set(key, {
      attempts: 1,
      firstAttempt: now,
      blockedUntil: null,
    });
    return false;
  }

  // Increment attempts
  state.attempts += 1;

  // Check if limit exceeded
  if (state.attempts > maxAttempts) {
    state.blockedUntil = now + windowMs;
    rateLimitStore.set(key, state);
    return true;
  }

  rateLimitStore.set(key, state);
  return false;
}

/**
 * Reset rate limit for a key
 */
export function resetRateLimit(key: string): void {
  rateLimitStore.delete(key);
}

/**
 * Get remaining time for rate limit
 */
export function getRateLimitResetTime(key: string): number | null {
  const state = rateLimitStore.get(key);
  if (!state?.blockedUntil) return null;

  const remaining = state.blockedUntil - Date.now();
  return remaining > 0 ? remaining : null;
}

/**
 * Sanitize user input to prevent XSS
 * Note: This function should only be used client-side
 */
export function sanitizeInput(input: string): string {
  if (typeof window === "undefined") {
    // Server-side: basic string sanitization
    return input
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;");
  }

  // Client-side: use DOM API
  const div = document.createElement("div");
  div.textContent = input;
  return div.innerHTML;
}

/**
 * Validate password strength
 */
export function validatePasswordStrength(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }

  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one number");
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push("Password must contain at least one special character");
  }

  // Common password check
  const commonPasswords = [
    "password",
    "12345678",
    "qwerty",
    "abc123",
    "password123",
  ];
  if (
    commonPasswords.some((common) => password.toLowerCase().includes(common))
  ) {
    errors.push("Password is too common");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Secure random string generator
 */
export function generateSecureRandom(length: number = 32): string {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join(
    ""
  );
}

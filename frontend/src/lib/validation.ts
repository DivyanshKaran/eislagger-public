/**
 * Validation schemas for user inputs and URL parameters
 * Using Zod for runtime type checking and sanitization
 */

import { z } from "zod";

/**
 * Cart Item Schema - validates cart items from URL parameters
 */
const BaseCartItemSchema = z.object({
  id: z.union([z.string(), z.number()]),
  name: z.string().min(1).max(200),
  price: z.number().positive().finite(),
  qty: z.number().int().positive().max(1000),
  emoji: z.string().min(1).max(10),
  image: z.string().url().optional().or(z.string().max(500)),
});

export type CartItem = {
  id: string;
  name: string;
  price: number;
  qty: number;
  emoji: string;
  image?: string;
};

export const CartItemSchema: z.ZodType<CartItem, z.ZodTypeDef, unknown> = BaseCartItemSchema.transform((val) => ({
  ...val,
  id: String(val.id),
}));

export const CartSchema = z.array(CartItemSchema).max(100); // Max 100 items

/**
 * Customer Info Schema - validates customer information
 */
export const CustomerInfoSchema = z.object({
  name: z.string().min(2).max(100).trim(),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number"),
  email: z.string().email().max(200).trim().toLowerCase(),
});

export type CustomerInfo = z.infer<typeof CustomerInfoSchema>;

/**
 * Shop ID Schema - validates shop IDs from URL parameters
 */
export const ShopIdSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-zA-Z0-9_-]+$/);

/**
 * Review Schema - validates user reviews
 */
export const ReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().min(3).max(200).trim(),
  content: z.string().min(10).max(2000).trim(),
  user: z.string().min(2).max(100).trim(),
});

export type Review = z.infer<typeof ReviewSchema>;

/**
 * Search Query Schema - validates search inputs
 */
export const SearchQuerySchema = z.string().min(1).max(200).trim();

/**
 * Pagination Schema - validates pagination parameters
 */
export const PaginationSchema = z.object({
  page: z.number().int().positive().max(10000).default(1),
  limit: z.number().int().positive().max(100).default(20),
});

/**
 * Email Schema - validates email content
 */
export const EmailSchema = z.object({
  from: z.string().email().max(200),
  to: z.string().email().max(200),
  subject: z.string().min(1).max(500).trim(),
  content: z.string().min(1).max(50000).trim(),
});

export type Email = z.infer<typeof EmailSchema>;

/**
 * Safe Parse Helpers - utility functions for safe parsing
 */

export function safeParseJSON<T>(
  jsonString: string,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; error: string } {
  try {
    const parsed = JSON.parse(jsonString);
    const validated = schema.safeParse(parsed);

    if (!validated.success) {
      return {
        success: false,
        error: `Validation failed: ${validated.error.errors.map((e) => e.message).join(", ")}`,
      };
    }

    return { success: true, data: validated.data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Invalid JSON",
    };
  }
}

export function safeParseCart(
  cartString: string
): { success: true; data: CartItem[] } | { success: false; error: string } {
  try {
    const decoded = decodeURIComponent(cartString);
    const result = safeParseJSON(decoded, CartSchema);
    if (result.success) {
      return { success: true, data: result.data as CartItem[] };
    }
    return result;
  } catch (error) {
    return {
      success: false,
      error: "Failed to decode cart data",
    };
  }
}

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify, type JWTPayload } from "jose";

// Map path prefixes to required roles (lowercase)
const roleRoutes: Array<{ prefix: string; role: string }> = [
  { prefix: "/executive", role: "executive" },
  { prefix: "/manufacturer", role: "manufacturer" },
  { prefix: "/clerk", role: "clerk" },
  { prefix: "/patron", role: "patron" },
];

// JWT Secret - lazy load to avoid build-time errors
function getSecret(): Uint8Array {
  const JWT_SECRET =
    process.env.JWT_SECRET || "dev-only-secret-replace-immediately";

  if (!process.env.JWT_SECRET && process.env.NODE_ENV === "development") {
    console.error("SECURITY WARNING: JWT_SECRET environment variable is not set.");
  }

  return new TextEncoder().encode(JWT_SECRET);
}

interface TokenPayload extends JWTPayload {
  userId: string;
  role: string;
  email?: string;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const matched = roleRoutes.find((r) => pathname.startsWith(r.prefix));
  if (!matched) {
    return NextResponse.next();
  }

  // Read JWT token from cookie
  const token = request.cookies.get("auth_token")?.value;

  if (!token) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  try {
    // Verify JWT token signature and expiration
    const { payload } = await jwtVerify(token, getSecret());
    const tokenData = payload as TokenPayload;

    // Verify role from token matches required route role
    const tokenRole = tokenData.role?.toLowerCase();

    if (!tokenRole) {
      throw new Error("No role in token");
    }

    if (tokenRole !== matched.role) {
      const url = request.nextUrl.clone();
      url.pathname = "/403";
      return NextResponse.rewrite(url);
    }

    // Token is valid and role matches
    return NextResponse.next();
  } catch (error) {
    // Token verification failed (invalid signature, expired, or malformed)
    // Only log in development to prevent info disclosure
    if (process.env.NODE_ENV === "development") {
      console.error("JWT verification failed:", error);
    }

    // Clear invalid token cookies
    const response = NextResponse.redirect(new URL("/auth/login", request.url));
    response.cookies.delete("auth_token");
    response.cookies.delete("user_role");

    return response;
  }
}

export const config = {
  matcher: [
    "/executive/:path*",
    "/manufacturer/:path*",
    "/clerk/:path*",
    "/patron/:path*",
  ],
};

import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

import { rateLimit } from './lib/rate-limit';

export default withAuth(
  async function middleware(req) {
    // Rate limiting
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
    const { success } = await rateLimit.limit(ip);

    if (!success) {
      return NextResponse.json(
        { error: "Too many requests" },
        { status: 429 }
      );
    }

    const token = req.nextauth.token;
    const isAdmin = (token as any)?.role === "ADMIN" || (token as any)?.role === "SUPERADMIN";

    // Protect admin routes
    if (req.nextUrl.pathname.startsWith("/admin") && !isAdmin) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow public routes
        if (
          req.nextUrl.pathname.startsWith("/auth") ||
          req.nextUrl.pathname === "/" ||
          req.nextUrl.pathname.startsWith("/api/auth") ||
          req.nextUrl.pathname.startsWith("/books") ||
          req.nextUrl.pathname.startsWith("/categories") ||
          req.nextUrl.pathname.startsWith("/search")
        ) {
          return true;
        }

        // Require auth for protected routes
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*",
    "/profile/:path*",
    "/cart/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/wishlist/:path*",
    "/api/:path*",
  ],
};

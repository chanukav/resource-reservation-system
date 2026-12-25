import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const COOKIE_NAME = "primewave_auth_session";

function hasPotentiallyValidSessionCookie(request: NextRequest): boolean {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const expiry = Number.parseInt(parts[1], 10);
  if (Number.isNaN(expiry) || Date.now() > expiry) {
    return false;
  }

  return Boolean(parts[0] && parts[2]);
}

/**
 * Optimistic auth redirect before rendering RootLayout/DashboardShell.
 * Full cryptographic HMAC + PostgreSQL verification still runs in `getCurrentUser()`.
 */
export function proxy(request: NextRequest) {
  if (!hasPotentiallyValidSessionCookie(request)) {
    const loginUrl = new URL("/login", request.url);
    const { pathname } = request.nextUrl;
    if (pathname !== "/") {
      loginUrl.searchParams.set("redirect", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/reservations/:path*",
    "/admin/:path*",
    "/notifications/:path*",
  ],
};

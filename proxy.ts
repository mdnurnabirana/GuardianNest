/**
 * Proxy for Route Protection (Next.js 16 proxy convention;
 * replaces the deprecated middleware file convention)
 *
 * Uses getToken() for JWT session checks.
 * Configured for NextAuth v5 with proper environment variable handling.
 */

import { getToken } from "next-auth/jwt"
import { NextResponse, type NextRequest } from "next/server"
import { normalizeRole, roleHomePath } from "@/lib/roles"

export async function proxy(request: NextRequest) {
  // Use AUTH_SECRET (NextAuth v5) or fallback to NEXTAUTH_SECRET
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET

  // NextAuth v5 names the cookie "authjs.session-token" and uses that name
  // as the JWT salt; getToken must be given both or it cannot decode it.
  // Mirror Auth.js: secure-cookie naming follows the configured/actual URL,
  // not NODE_ENV.
  const secureCookie =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https" ||
    // NEXTAUTH_URL=https://… makes Auth.js issue the __Secure- cookie even
    // when developing on http://localhost.
    (process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "").startsWith("https:")
  const cookieName = secureCookie
    ? "__Secure-authjs.session-token"
    : "authjs.session-token"
  const token = await getToken({
    req: request,
    secret,
    secureCookie,
    cookieName,
    salt: cookieName,
  })

  const { pathname } = request.nextUrl

  // Check if user is authenticated
  if (!token) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Check admin routes
  if (pathname.startsWith("/admin") && token.role !== "admin") {
    return NextResponse.redirect(new URL("/", request.url))
  }

  // Role-segment guards for /dashboard/* (UX layer; server layouts re-check)
  if (pathname.startsWith("/dashboard")) {
    const role = normalizeRole(typeof token.role === "string" ? token.role : null)
    const segment = pathname.split("/")[2]
    const wrongArea =
      (segment === "admin" && role !== "admin") ||
      (segment === "caregiver" && role !== "caregiver" && role !== "admin") ||
      (segment === "customer" && role === "caregiver")
    if (wrongArea) {
      return NextResponse.redirect(new URL(roleHomePath(role), request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/booking/:path*",
    "/my-bookings",
    "/payment/:path*",
    "/profile",
    "/admin/:path*",
    "/dashboard",
    "/dashboard/:path*",
  ],
}

/** Routes that render their own full-bleed chrome (no site header/footer). */
const AUTH_PREFIXES = ["/login", "/register", "/forgot-password", "/reset-password"]

export function isAuthRoute(pathname?: string | null) {
  return !!pathname && AUTH_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

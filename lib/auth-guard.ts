import type { Session } from "next-auth";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { normalizeRole, type AppRole } from "@/lib/roles";

export { normalizeRole, roleHomePath, type AppRole } from "@/lib/roles";

export function apiError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

type RequireRoleResult =
  | { session: Session; response?: undefined }
  | { session?: undefined; response: NextResponse };

/**
 * Server-side role guard for route handlers and server components.
 * Returns the session, or a ready-to-return JSON response (401/403).
 */
export async function requireRole(
  roles: AppRole[],
): Promise<RequireRoleResult> {
  const session = await auth();
  if (!session?.user) {
    return { response: apiError("Unauthorized", 401) };
  }
  if (!roles.includes(normalizeRole(session.user.role))) {
    return { response: apiError("Forbidden", 403) };
  }
  return { session };
}

/** Session-only guard: returns null when signed out. */
export async function requireSession(): Promise<Session | null> {
  const session = await auth();
  return session?.user ? session : null;
}

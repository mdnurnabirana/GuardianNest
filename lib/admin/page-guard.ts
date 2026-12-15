import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { normalizeRole, roleHomePath } from "@/lib/roles";

/** Server-component guard for /dashboard/admin/* pages. Never returns without an admin session. */
export async function requireAdminPage(callbackPath: string) {
  const session = await auth();
  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }
  if (normalizeRole(session.user.role) !== "admin") {
    redirect(roleHomePath(session.user.role));
  }
  return session;
}

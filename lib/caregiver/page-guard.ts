import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { normalizeRole, roleHomePath } from "@/lib/roles";

/** Server-component guard for /dashboard/caregiver/* (caregiver or admin). */
export async function requireCaregiverPage(callbackPath: string) {
  const session = await auth();
  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }
  const role = normalizeRole(session.user.role);
  if (role === "customer") {
    redirect(roleHomePath("customer"));
  }
  return session;
}

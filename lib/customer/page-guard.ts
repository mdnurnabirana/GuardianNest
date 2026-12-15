import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { normalizeRole, roleHomePath } from "@/lib/roles";

/** Server-component guard for /dashboard/customer/* (admins may view too). */
export async function requireCustomerPage(callbackPath: string) {
  const session = await auth();
  if (!session?.user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }
  const role = normalizeRole(session.user.role);
  if (role === "caregiver") {
    redirect(roleHomePath("caregiver"));
  }
  return session;
}

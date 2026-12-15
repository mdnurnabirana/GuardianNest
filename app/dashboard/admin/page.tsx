import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { normalizeRole, roleHomePath } from "@/lib/roles";

export default async function DashboardAdminPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/dashboard/admin");
  if (normalizeRole(session.user.role) !== "admin") {
    redirect(roleHomePath(session.user.role));
  }
  redirect("/admin/bookings");
}

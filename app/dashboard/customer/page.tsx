import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { normalizeRole, roleHomePath } from "@/lib/roles";

export default async function DashboardCustomerPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/dashboard/customer");
  if (normalizeRole(session.user.role) !== "customer") {
    redirect(roleHomePath(session.user.role));
  }
  redirect("/my-bookings");
}

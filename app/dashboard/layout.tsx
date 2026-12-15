import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard/DashboardShell";
import { auth } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/constants/navigation";
import { normalizeRole } from "@/lib/roles";

/**
 * Dashboard shell layout (Step 07).
 * Session required here; role-segment enforcement lives in proxy.ts
 * (redirect UX) and is re-checked by each dashboard page (security).
 */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  const role = normalizeRole(session.user.role);
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <DashboardShell
      role={role}
      defaultOpen={defaultOpen}
      user={{
        name: session.user.name ?? "Account",
        email: session.user.email ?? "",
        image: session.user.image ?? null,
        roleLabel: ROLE_LABELS[role],
      }}
    >
      {children}
    </DashboardShell>
  );
}

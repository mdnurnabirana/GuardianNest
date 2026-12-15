"use client";

import type { ReactNode } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import type { AppRole } from "@/lib/roles";
import { AppSidebar } from "./AppSidebar";
import { DashboardTopbar } from "./DashboardTopbar";
import type { DashboardUser } from "./UserMenu";

export function DashboardShell({
  role,
  user,
  defaultOpen = true,
  children,
}: {
  role: AppRole;
  user: DashboardUser;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar role={role} user={user} />
      <SidebarInset>
        <DashboardTopbar role={role} user={user} />
        <div className="mx-auto w-full flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

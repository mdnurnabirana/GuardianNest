"use client";

import { SessionProvider } from "next-auth/react";
import type { ReactNode } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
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
    <SessionProvider>
    <SidebarProvider defaultOpen={defaultOpen}>
      <TooltipProvider>
        <AppSidebar role={role} user={user} />
        <SidebarInset className="min-w-0">
          <DashboardTopbar role={role} user={user} />
          <div className="mx-auto w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </SidebarInset>
        <Toaster position="top-center" />
      </TooltipProvider>
    </SidebarProvider>
    </SessionProvider>
  );
}

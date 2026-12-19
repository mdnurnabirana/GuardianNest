"use client";

import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { useBranding } from "@/components/brand/branding-context";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { ROLE_LABELS, ROLE_NAV, activeNavItem } from "@/lib/constants/navigation";
import type { AppRole } from "@/lib/roles";
import { UserMenu, type DashboardUser } from "./UserMenu";

export function AppSidebar({
  role,
  user,
}: {
  role: AppRole;
  user: DashboardUser;
}) {
  const pathname = usePathname();
  const { light, dark } = useBranding();
  const hasLogo = Boolean(light || dark);
  const items = ROLE_NAV[role];
  const active = activeNavItem(role, pathname ?? "");

  return (
    <Sidebar collapsible="icon" role="complementary" aria-label="Dashboard sidebar">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="GuardianNest">
              <Link href="/" aria-label="GuardianNest home">
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground",
                    hasLogo && "hidden group-data-[collapsible=icon]:flex",
                  )}
                >
                  <ShieldCheck className="size-4.5" strokeWidth={1.75} />
                </span>
                <span className="group-data-[collapsible=icon]:hidden">
                  <BrandLogo
                    surface="dark"
                    className="h-9"
                    fallback={
                      <span className="text-base font-semibold tracking-tight text-sidebar-foreground">
                        Guardian<span className="text-sidebar-primary">Nest</span>
                      </span>
                    }
                  />
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] font-medium tracking-[0.12em] text-sidebar-foreground/55 uppercase">{ROLE_LABELS[role]} workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={active?.href === item.href}
                    tooltip={item.label}
                  >
                    <Link href={item.href} aria-current={active?.href === item.href ? "page" : undefined}>
                      <item.icon />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                  {item.badge ? (
                    <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                  ) : null}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <UserMenu user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

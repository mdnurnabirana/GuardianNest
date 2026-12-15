"use client";

import { Bell, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { activeNavItem } from "@/lib/constants/navigation";
import type { AppRole } from "@/lib/roles";
import { UserAvatar } from "./UserMenu";
import type { DashboardUser } from "./UserMenu";

export function DashboardTopbar({
  role,
  user,
}: {
  role: AppRole;
  user: DashboardUser;
}) {
  const pathname = usePathname() ?? "";
  const searchRef = useRef<HTMLInputElement>(null);
  const active = activeNavItem(role, pathname);
  const title = active?.label ?? "Dashboard";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6">
      <SidebarTrigger className="-ml-1 min-h-11 min-w-11" aria-label="Toggle sidebar" />
      <Separator orientation="vertical" className="mr-1 h-6" />

      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
          Dashboard
        </p>
        <p className="truncate text-sm font-semibold text-ink" aria-current="page">
          {title}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
          <Input
            ref={searchRef}
            type="search"
            placeholder="Search…"
            aria-label="Search dashboard (content search arrives with each module)"
            className="h-10 w-52 pl-9 pr-12 lg:w-64"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
            ⌘K
          </kbd>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="min-h-11 min-w-11"
              aria-label="Notifications"
            >
              <Bell />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <p className="px-2 py-3 text-sm text-ink-muted">
              No notifications yet. Booking updates will appear here.
            </p>
          </DropdownMenuContent>
        </DropdownMenu>

        <ThemeToggle />

        <div className="hidden sm:block">
          <UserAvatar user={user} className="size-9" />
        </div>
      </div>
    </header>
  );
}

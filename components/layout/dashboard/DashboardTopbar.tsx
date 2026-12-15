"use client";

import { Bell, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ROLE_LABELS, activeNavItem } from "@/lib/constants/navigation";
import type { AppRole } from "@/lib/roles";
import { CommandPalette } from "./CommandPalette";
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
  const [paletteOpen, setPaletteOpen] = useState(false);
  const active = activeNavItem(role, pathname);
  const title = active?.label ?? "Dashboard";

  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6">
      <SidebarTrigger className="-ml-1 size-9" aria-label="Toggle sidebar" />
      <Separator orientation="vertical" className="mr-1 h-5" />

      <nav aria-label="Breadcrumb" className="min-w-0 text-sm">
        <ol className="flex items-center gap-1.5">
          <li className="hidden text-ink-muted sm:block">{ROLE_LABELS[role]}</li>
          <li className="hidden text-ink-muted sm:block" aria-hidden="true">/</li>
          <li className="truncate font-medium text-ink" aria-current="page">{title}</li>
        </ol>
      </nav>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <Button
          type="button"
          variant="outline"
          className="hidden h-9 w-56 justify-start gap-2 px-3 font-normal text-ink-muted md:inline-flex lg:w-64"
          onClick={() => setPaletteOpen(true)}
          aria-label="Open command menu"
        >
          <Search />
          <span>Jump to…</span>
          <kbd className="ml-auto rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-semibold">⌘K</kbd>
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setPaletteOpen(true)}
          aria-label="Open command menu"
        >
          <Search />
        </Button>
        <CommandPalette role={role} open={paletteOpen} onOpenChange={setPaletteOpen} />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="Notifications">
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
          <UserAvatar user={user} className="size-8" />
        </div>
      </div>
    </header>
  );
}

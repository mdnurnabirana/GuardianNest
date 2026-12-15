"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isAuthRoute } from "@/lib/auth-routes";

/**
 * Route-aware main landmark: public/legacy pages get a single <main>;
 * /dashboard routes render their own <main> via SidebarInset, so the
 * root wrapper steps aside to a plain div (one main landmark per page).
 */
export function RouteMain({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/dashboard") || isAuthRoute(pathname)) {
    return <div id="main-content">{children}</div>;
  }
  return (
    <main id="main-content" className="min-h-screen">
      {children}
    </main>
  );
}

"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { isAuthRoute } from "@/lib/auth-routes";
import { cn } from "@/lib/utils";

/**
 * Sticky header frame (scroll shadow + dashboard-route suppression).
 * Children are server-rendered by SiteHeader where possible.
 */
export function HeaderFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname?.startsWith("/dashboard") || isAuthRoute(pathname)) return null;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-background/85 backdrop-blur-md transition-shadow duration-200",
        scrolled ? "border-border shadow-sm" : "border-transparent",
      )}
    >
      {children}
    </header>
  );
}

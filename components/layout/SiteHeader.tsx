"use client";

import { LogOut, Menu, Phone } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/layout/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/caregivers", label: "Caregivers" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => {
    if (href.startsWith("/#")) return false;
    if (href === "/services") {
      return pathname === href || pathname?.startsWith("/service/");
    }
    return pathname === href || !!pathname?.startsWith(`${href}/`);
  };

  // Dashboard routes render their own app shell (Step 07) — no marketing header.
  if (pathname?.startsWith("/dashboard")) return null;

  const dashboardHref =
    session?.user.role === "admin" ? "/dashboard/admin" : "/dashboard/customer";
  const dashboardLabel =
    session?.user.role === "admin" ? "Admin dashboard" : "Dashboard";

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-background/85 backdrop-blur-md transition-shadow duration-200",
        scrolled ? "border-border shadow-sm" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "relative rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent-soft hover:text-ink",
                isActive(link.href) ? "text-primary" : "text-ink-muted",
              )}
            >
              {link.label}
              {isActive(link.href) ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary"
                />
              ) : null}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <a
            href="tel:+8801234567890"
            className="mr-1 hidden items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-primary xl:flex"
          >
            <Phone className="size-4" />
            +880 1234-567890
          </a>

          <ThemeToggle />

          {session ? (
            <>
              <Button asChild className="hidden min-h-11 sm:inline-flex">
                <Link href={dashboardHref}>{dashboardLabel}</Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="min-h-11 min-w-11"
                aria-label="Sign out"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                <LogOut />
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden min-h-11 sm:inline-flex">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild className="hidden min-h-11 sm:inline-flex">
                <Link href="/services">Book a caregiver</Link>
              </Button>
            </>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="min-h-11 min-w-11 lg:hidden"
                aria-label="Open menu"
              >
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetHeader>
                <SheetTitle className="text-left">
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1 px-4">
                {NAV_LINKS.map((link) => (
                  <SheetClose key={link.label} asChild>
                    <Link
                      href={link.href}
                      aria-current={isActive(link.href) ? "page" : undefined}
                      className={cn(
                        "rounded-md px-3 py-3 text-base font-medium",
                        isActive(link.href)
                          ? "bg-accent-soft text-primary"
                          : "text-ink hover:bg-accent-soft",
                      )}
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}
                <a
                  href="tel:+8801234567890"
                  className="flex items-center gap-2 px-3 py-3 text-base font-medium text-ink-muted"
                >
                  <Phone className="size-4" /> +880 1234-567890
                </a>
                <div className="mt-4 space-y-2">
                  {session ? (
                    <SheetClose asChild>
                      <Button asChild className="min-h-11 w-full">
                        <Link href={dashboardHref}>{dashboardLabel}</Link>
                      </Button>
                    </SheetClose>
                  ) : (
                    <>
                      <SheetClose asChild>
                        <Button asChild className="min-h-11 w-full">
                          <Link href="/services">Book a caregiver</Link>
                        </Button>
                      </SheetClose>
                      <SheetClose asChild>
                        <Button asChild variant="outline" className="min-h-11 w-full">
                          <Link href="/login">Login</Link>
                        </Button>
                      </SheetClose>
                    </>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

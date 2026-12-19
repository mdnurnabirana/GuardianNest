"use client";

import { Menu, Phone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/layout/Logo";
import { isNavActive, NAV_LINKS } from "@/components/layout/NavLinks";
import { useSupport } from "@/components/support-context";
import { signOutToHome } from "@/lib/auth-client";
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

export function MobileMenu({ userRole }: { userRole: string | null }) {
  const support = useSupport();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isAdmin = userRole === "admin";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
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
          {NAV_LINKS.map((link) => {
            const active = isNavActive(pathname, link.href);
            return (
              <SheetClose key={link.label} asChild>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-md px-3 py-3 text-base font-medium",
                    active
                      ? "bg-accent-soft text-primary"
                      : "text-ink hover:bg-accent-soft",
                  )}
                >
                  {link.label}
                </Link>
              </SheetClose>
            );
          })}
          <a
            href={support.phoneHref}
            className="flex items-center gap-2 px-3 py-3 text-base font-medium text-ink-muted"
          >
            <Phone className="size-4" /> {support.phone}
          </a>
          <div className="mt-4 space-y-2">
            {userRole ? (
              <>
                <SheetClose asChild>
                  <Button asChild className="min-h-11 w-full">
                    <Link href={isAdmin ? "/dashboard/admin" : "/dashboard/customer"}>
                      {isAdmin ? "Admin dashboard" : "Dashboard"}
                    </Link>
                  </Button>
                </SheetClose>
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 w-full"
                  onClick={signOutToHome}
                >
                  Sign out
                </Button>
              </>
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
  );
}

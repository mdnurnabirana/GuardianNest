"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { signOutToHome } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function AuthControls({ userRole }: { userRole: string | null }) {
  if (userRole) {
    const isAdmin = userRole === "admin";
    return (
      <>
        <Button asChild className="hidden min-h-11 sm:inline-flex">
          <Link href={isAdmin ? "/dashboard/admin" : "/dashboard/customer"}>
            {isAdmin ? "Admin dashboard" : "Dashboard"}
          </Link>
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="min-h-11 min-w-11"
          aria-label="Sign out"
          onClick={signOutToHome}
        >
          <LogOut />
        </Button>
      </>
    );
  }

  return (
    <>
      <Button asChild variant="ghost" className="hidden min-h-11 sm:inline-flex">
        <Link href="/login">Login</Link>
      </Button>
      <Button asChild className="hidden min-h-11 sm:inline-flex">
        <Link href="/services">Book a caregiver</Link>
      </Button>
    </>
  );
}

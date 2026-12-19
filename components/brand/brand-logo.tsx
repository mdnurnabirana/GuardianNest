"use client";

import type { ReactNode } from "react";
import { useBranding } from "@/components/brand/branding-context";
import { cn } from "@/lib/utils";

/**
 * Shows the admin-uploaded logo, or `fallback` (the built-in mark) when none is set.
 * `adaptive` follows light/dark mode; `dark` is for surfaces that are always dark
 * (footer, sidebar). A logo made for light backgrounds is set on a white plate there.
 */
export function BrandLogo({
  surface,
  fallback,
  className,
}: {
  surface: "adaptive" | "dark";
  fallback: ReactNode;
  className?: string;
}) {
  const { light, dark } = useBranding();
  const img = "h-12 w-auto max-w-56 object-contain";

  if (surface === "dark") {
    const src = dark ?? light;
    if (!src) return <>{fallback}</>;
    return (
      // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded, hosted on imgBB
      <img src={src} alt="GuardianNest" className={cn(img, !dark && "rounded-md bg-white p-1", className)} />
    );
  }

  if (!light) return <>{fallback}</>;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded, hosted on imgBB */}
      <img src={light} alt="GuardianNest" className={cn(img, dark && "dark:hidden", !dark && "dark:rounded-md dark:bg-white dark:p-1", className)} />
      {dark ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded, hosted on imgBB
        <img src={dark} alt="GuardianNest" className={cn(img, "hidden dark:block", className)} />
      ) : null}
    </>
  );
}

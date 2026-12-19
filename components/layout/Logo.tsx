"use client";

import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  compactOnMobile = false,
}: {
  className?: string;
  compactOnMobile?: boolean;
}) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandLogo
        surface="adaptive"
        fallback={
          <>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShieldCheck className="size-5" strokeWidth={1.75} />
          </span>
          <span
            className={cn(
              "font-serif text-xl font-semibold tracking-tight text-ink",
              compactOnMobile && "max-[400px]:hidden",
            )}
          >
            Guardian<span className="text-primary">Nest</span>
          </span>
          </>
        }
      />
    </Link>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const EXCLUDED_PREFIXES = [
  "/admin",
  "/dashboard",
  "/my-bookings",
  "/profile",
  "/booking",
  "/payment",
  "/receipt",
];

/**
 * 3px scroll-progress bar under the header — public pages only.
 * Dependency-free scroll listener (no motion lib in the root bundle).
 */
export function ScrollProgress() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement>(null);

  const excluded = EXCLUDED_PREFIXES.some((prefix) =>
    pathname?.startsWith(prefix),
  );

  useEffect(() => {
    if (excluded) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [excluded]);

  if (excluded) return null;

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-primary"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

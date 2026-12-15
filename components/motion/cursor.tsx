"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const EXCLUDED_PREFIXES = [
  "/admin",
  "/dashboard",
  "/my-bookings",
  "/profile",
  "/booking",
  "/payment",
  "/receipt",
  "/login",
  "/register",
];

type CursorVariant = "default" | "hover" | "text";

/**
 * Custom cursor for public marketing pages (desktop fine-pointer only):
 * teal dot + lerped trailing ring that expands over interactive elements.
 * Never on dashboards/forms (native cursor), touch, or reduced-motion.
 * Gated by the `custom-cursor` class on <html> (see globals.css).
 */
export function Cursor() {
  const pathname = usePathname();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>("default");

  const excluded = EXCLUDED_PREFIXES.some((prefix) =>
    pathname?.startsWith(prefix),
  );

  useEffect(() => {
    if (excluded) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!fine || reduce) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setEnabled(true);
    });
    return () => {
      cancelled = true;
    };
  }, [excluded]);

  useEffect(() => {
    if (!enabled || excluded) return;
    const root = document.documentElement;
    root.classList.add("custom-cursor");

    const pos = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea")) {
        setVariant((v) => (v === "text" ? v : "text"));
      } else if (
        target?.closest("a, button, select, [data-cursor], [role='button']")
      ) {
        setVariant((v) => (v === "hover" ? v : "hover"));
      } else {
        setVariant((v) => (v === "default" ? v : "default"));
      }
    };

    const loop = () => {
      ring.x += (pos.x - ring.x) * 0.18;
      ring.y += (pos.y - ring.y) * 0.18;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      root.classList.remove("custom-cursor");
    };
  }, [enabled, excluded]);

  if (!enabled || excluded) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed top-0 left-0 z-[9999] rounded-full border border-primary/50 transition-[width,height,background-color,border-color] duration-200",
          variant === "hover" && "border-primary bg-accent-soft/50",
          variant === "text" && "border-primary/40",
        )}
        style={{
          width: variant === "hover" ? 48 : variant === "text" ? 20 : 32,
          height: variant === "hover" ? 48 : variant === "text" ? 20 : 32,
        }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9999] size-1.5 rounded-full bg-primary"
      />
    </>
  );
}

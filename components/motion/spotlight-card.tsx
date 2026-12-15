"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Card with a cursor-tracking soft glow (CSS vars --mouse-x/--mouse-y).
 * One shared wrapper — pointermove is rAF-throttled by the browser
 * compositor via direct style writes (no React state, no re-renders).
 */
export function SpotlightCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
      }}
      className={cn(
        "group relative overflow-hidden rounded-lg border border-border bg-surface",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(260px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), var(--accent-soft), transparent 70%)",
        }}
      />
      <div className="relative flex flex-1 flex-col">{children}</div>
    </div>
  );
}

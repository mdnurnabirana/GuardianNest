"use client";

import dynamic from "next/dynamic";

// Client-side lazy wrapper so Embla/carousel JS stays out of the
// home page's initial bundle (Step 13). SSR disabled here (client
// component) — placeholder height in app/page.tsx limits shift.
const Testimonials = dynamic(
  () => import("@/components/home/testimonials").then((m) => m.Testimonials),
  { ssr: false },
);

export function TestimonialsLazy() {
  return <Testimonials />;
}

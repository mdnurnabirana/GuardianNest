"use client";

import dynamic from "next/dynamic";
import type { PublicReview } from "@/lib/caregivers/public";

// Client-side lazy wrapper keeps Embla/carousel JS out of the home page's
// initial bundle. Reviews are loaded from the database by the page.
const Testimonials = dynamic(
  () => import("@/components/home/testimonials").then((m) => m.Testimonials),
  { ssr: false },
);

export function TestimonialsLazy({ reviews }: { reviews: PublicReview[] }) {
  return <Testimonials reviewsData={reviews} />;
}

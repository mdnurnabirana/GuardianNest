import type { Metadata } from "next";
import { CtaSection } from "@/components/home/cta-section";
import { Faq } from "@/components/home/faq";
import { FeaturedCaregivers } from "@/components/home/featured-caregivers";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { ServicesSection } from "@/components/home/services-section";
import { TrustStrip } from "@/components/home/trust-strip";
import { WhyUs } from "@/components/home/why-us";

import { getTrustStats, listPublicReviews } from "@/lib/caregivers/public";
import { TestimonialsLazy } from "@/components/home/testimonials-lazy";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: "GuardianNest — Trusted Caregiver Booking in Bangladesh",
  description:
    "Book background-checked caregivers for babies, elderly parents, and sick family members. Hourly or daily care, secure payment, printable receipts — across Bangladesh.",
};

export default async function HomePage() {
  const [reviews, stats] = await Promise.all([listPublicReviews().catch(() => []), getTrustStats()]);
  return (
    <>
      <Hero stats={stats} />
      <TrustStrip />
      <ServicesSection />
      <HowItWorks />
      <FeaturedCaregivers />
      <WhyUs stats={stats} />
      <div className={reviews.length ? "min-h-[420px]" : undefined}>
        <TestimonialsLazy reviews={reviews} />
      </div>
      <Faq />
      <CtaSection />
    </>
  );
}

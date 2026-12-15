import type { Metadata } from "next";
import { CtaSection } from "@/components/home/cta-section";
import { Faq } from "@/components/home/faq";
import { FeaturedCaregivers } from "@/components/home/featured-caregivers";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { ServicesSection } from "@/components/home/services-section";
import { Testimonials } from "@/components/home/testimonials";
import { TrustStrip } from "@/components/home/trust-strip";
import { WhyUs } from "@/components/home/why-us";

export const metadata: Metadata = {
  title: "GuardianNest — Trusted Caregiver Booking in Bangladesh",
  description:
    "Book background-checked caregivers for babies, elderly parents, and sick family members. Hourly or daily care, secure payment, printable receipts — across Bangladesh.",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <ServicesSection />
      <HowItWorks />
      <FeaturedCaregivers />
      <WhyUs />
      <Testimonials />
      <Faq />
      <CtaSection />
    </>
  );
}

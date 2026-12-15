"use client";

import { Reveal } from "@/components/motion/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "How are caregivers vetted?",
    a: "Every caregiver passes a background check and ID verification, completes a care-skills assessment, and is rated by families after each booking. Caregivers who fall below our standards are removed from the platform.",
  },
  {
    q: "What does it cost?",
    a: "Care is priced per hour or per day depending on the service — baby care starts at ৳200/hour, elderly care at ৳250/hour, and sick care at ৳300/hour. You confirm the exact total before paying, and every payment comes with an email invoice and printable receipt.",
  },
  {
    q: "How do I book, reschedule, or cancel?",
    a: "Choose a service, pick hourly or daily duration, add your date and address, and pay securely by card. You can review, reschedule, or cancel anytime from My Bookings — no phone calls to an office needed.",
  },
  {
    q: "Which areas do you cover?",
    a: "GuardianNest serves families across all eight divisions of Bangladesh, from Dhaka and Chattogram to Sylhet and Barisal. During booking you select your division, district, and full address so we can match a caregiver near you.",
  },
  {
    q: "What if my caregiver is sick or unavailable?",
    a: "Contact support any time — day or night. We will arrange a replacement caregiver for your booked hours wherever possible, or help you reschedule without penalty.",
  },
];

export function Faq() {
  return (
    <section aria-label="Frequently asked questions" className="py-14 md:py-20 lg:py-24">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:px-8">
        <Reveal>
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            Questions
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-ink md:text-4xl">
            Everything families ask us first
          </h2>
          <p className="mt-3 text-ink-muted">
            Still unsure about something? Our support team answers 24/7 at{" "}
            <a href="tel:+8801234567890" className="font-medium text-primary hover:underline">
              +880 1234-567890
            </a>
            .
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <Accordion type="single" collapsible className="w-full">
            {FAQS.map((faq, i) => (
              <AccordionItem key={faq.q} value={`faq-${i}`}>
                <AccordionTrigger className="text-left text-base font-semibold text-ink hover:text-primary">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-[15px] leading-relaxed text-ink-muted">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}

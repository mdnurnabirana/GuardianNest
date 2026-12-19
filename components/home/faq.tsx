"use client";

import { Headset } from "lucide-react";
import { useSupport } from "@/components/support-context";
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
    a: "GuardianNest serves families across all eight divisions of Bangladesh, in every city and district. During booking you select your division, district, and full address so we can match a caregiver near you.",
  },
  {
    q: "What if my caregiver is sick or unavailable?",
    a: "Contact support any time — day or night. We will arrange a replacement caregiver for your booked hours wherever possible, or help you reschedule without penalty.",
  },
];

export function Faq() {
  const support = useSupport();
  return (
    <section aria-label="Frequently asked questions" className="py-14 md:py-20 lg:py-24">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:px-8">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="font-serif text-3xl font-semibold text-balance text-ink md:text-4xl">
            Everything families ask us first
          </h2>
          <p className="mt-3 max-w-md text-lg leading-relaxed text-ink-muted">
            Straight answers on vetting, pricing, booking and coverage. If yours is not here, a real person will reply.
          </p>
          <div className="mt-6 flex items-center gap-4 rounded-xl border border-border bg-surface p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-primary">
              <Headset className="size-5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-ink">Talk to support, 24/7</p>
              <a href={support.phoneHref} className="text-primary hover:underline">
                {support.phone}
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <Accordion type="single" collapsible defaultValue="faq-0" className="w-full gap-3">
            {FAQS.map((faq, i) => (
              <AccordionItem
                key={faq.q}
                value={`faq-${i}`}
                className="rounded-xl border border-border bg-surface px-5 transition-colors data-[state=open]:border-primary/40 data-[state=open]:bg-accent-soft/40"
              >
                <AccordionTrigger className="gap-4 py-4 text-left text-base font-semibold text-ink hover:no-underline">
                  <span className="flex items-baseline gap-3">
                    <span className="font-serif text-sm text-primary tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    {faq.q}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-4 pl-8 text-[15px] leading-relaxed text-ink-muted">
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

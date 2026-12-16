import {
  CalendarClock,
  CreditCard,
  Headset,
  HeartHandshake,
  ShieldCheck,
  Star,
} from "lucide-react";
import type { ReactNode } from "react";
import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";
import type { TrustStats } from "@/lib/caregivers/public";

const ITEMS = [
  {
    icon: ShieldCheck,
    title: "Vetted before their first booking",
    text: "Background checks, ID verification, and a care-skills assessment come before any caregiver's first visit.",
  },
  {
    icon: HeartHandshake,
    title: "Matched to your family",
    text: "We match on service, location, language, and schedule — not whoever happens to be free.",
  },
  {
    icon: CalendarClock,
    title: "Flexible rescheduling",
    text: "Plans change. Reschedule or cancel from My Bookings without phone-tag with an office.",
  },
  {
    icon: CreditCard,
    title: "Secure payments, clear receipts",
    text: "Pay by card or mobile wallet. Every payment gets a printable receipt and an email invoice.",
  },
  {
    icon: Star,
    title: "Rated after every visit",
    text: "Families rate each booking, so ratings on a profile reflect real care — not marketing copy.",
  },
  {
    icon: Headset,
    title: "Support that answers",
    text: "Questions about a visit, a schedule, or a charge? Our support team is available 24/7.",
  },
];

export function WhyUs({ stats }: { stats: TrustStats }) {
  const figures = [
    stats.verifiedCaregivers > 0 && { value: <CountUp to={stats.verifiedCaregivers} />, label: "Verified caregivers" },
    stats.completedVisits > 0 && { value: <CountUp to={stats.completedVisits} />, label: "Visits completed" },
    stats.averageRating !== null && { value: <CountUp to={stats.averageRating} decimals={1} />, label: "Average family rating" },
    { value: "24/7", label: "Support, every day" },
  ].filter(Boolean) as { value: ReactNode; label: string }[];

  return (
    <section aria-label="Why GuardianNest" className="bg-surface py-14 md:py-20 lg:py-24">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:px-8">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl bg-ink p-8 text-white md:p-10 dark:bg-surface dark:ring-1 dark:ring-border">
            <h2 className="font-serif text-3xl font-semibold text-balance md:text-4xl">Built for trust, not just bookings</h2>
            <p className="mt-4 text-secondary-200">
              Every number here is counted from real bookings and reviews on GuardianNest.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-7">
              {figures.map((f) => (
                <div key={f.label}>
                  <dd className="font-serif text-4xl font-semibold tabular-nums">{f.value}</dd>
                  <dt className="mt-1 text-sm text-secondary-200">{f.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>

        <ul>
          {ITEMS.map((item, i) => (
            <li key={item.title}>
              <Reveal delay={(i % 3) * 0.06} className="flex gap-5 py-6 first:pt-0">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-primary">
                  <item.icon className="size-5" strokeWidth={1.75} />
                </span>
                <div>
                  <h3 className="font-serif text-xl font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-muted">{item.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

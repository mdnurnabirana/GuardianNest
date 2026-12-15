import {
  CalendarClock,
  CreditCard,
  Headset,
  HeartHandshake,
  ShieldCheck,
  Star,
} from "lucide-react";
import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";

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
    text: "Pay by card through Stripe. Every payment gets a printable receipt and an email invoice.",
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

const STATS = [
  { value: <CountUp to={500} suffix="+" />, label: "Families served" },
  { value: <CountUp to={50} suffix="+" />, label: "Verified caregivers" },
  { value: <CountUp to={4.9} decimals={1} />, label: "Average family rating" },
  { value: "24/7", label: "Support, every day" },
];

export function WhyUs() {
  return (
    <section aria-label="Why GuardianNest" className="bg-surface py-14 md:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            Why GuardianNest
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-ink md:text-4xl">
            Built for trust, not just bookings
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map((item, i) => (
            <Reveal key={item.title} delay={(i % 3) * 0.1} className="h-full">
              <SpotlightCard className="h-full p-6">
                <span className="flex size-11 items-center justify-center rounded-lg bg-accent-soft text-primary">
                  <item.icon className="size-5" strokeWidth={1.75} />
                </span>
                <h3 className="mt-4 font-serif text-lg font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.text}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10">
          <div className="grid grid-cols-2 gap-6 rounded-xl bg-ink px-6 py-8 text-center lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-serif text-3xl font-semibold text-white tabular-nums md:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-secondary-200">{stat.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

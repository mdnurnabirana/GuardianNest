import { CalendarCheck, ClipboardList, HeartHandshake, Home } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

const STEPS = [
  {
    icon: ClipboardList,
    title: "Tell us your needs",
    text: "Pick baby, elderly, or sick care. Choose hourly or daily, add your date, time, and address in about two minutes.",
    note: "About 2 minutes",
  },
  {
    icon: HeartHandshake,
    title: "Get matched",
    text: "We assign a background-checked, ID-verified caregiver who fits your location, schedule, and care needs.",
    note: "Matched to your area",
  },
  {
    icon: CalendarCheck,
    title: "Book and pay securely",
    text: "Confirm the details and pay by card or mobile wallet. You get an email invoice and a receipt you can print anytime.",
    note: "Receipt by email",
  },
  {
    icon: Home,
    title: "Care at your door",
    text: "Your caregiver arrives on time, follows your care notes, and your family gets updates. Rebook or reschedule from My Bookings.",
    note: "Rebook in one tap",
  },
];

/** Vertical timeline: a left rail with numbered nodes, copy on the right. */
export function HowItWorks() {
  return (
    <section id="how-it-works" aria-label="How GuardianNest works" className="scroll-mt-24 bg-accent-soft/50 py-14 md:py-20 lg:py-24">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:px-8">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="font-serif text-3xl font-semibold text-balance text-ink md:text-4xl">
            From booking to bedside in four steps
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-muted">
            No phone tag and no waiting on an office. Most families go from first click to a confirmed caregiver the same day.
          </p>
        </Reveal>

        <ol className="relative space-y-10">
          <span aria-hidden="true" className="absolute top-3 bottom-3 left-[1.375rem] w-px border-l-2 border-dashed border-primary/30" />
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 0.06} className="relative flex gap-5">
                <span className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full bg-primary font-serif text-lg font-semibold text-primary-foreground shadow-md">
                  {i + 1}
                </span>
                <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
                  <div className="flex items-center gap-2 text-primary">
                    <step.icon className="size-5" strokeWidth={1.75} />
                    <span className="text-sm font-medium">{step.note}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{step.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

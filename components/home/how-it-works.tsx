import { CalendarCheck, ClipboardList, HeartHandshake, Home } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";

const STEPS = [
  {
    icon: ClipboardList,
    step: "01",
    title: "Tell us your needs",
    text: "Pick baby, elderly, or sick care. Choose hourly or daily, add your date, time, and address in about two minutes.",
  },
  {
    icon: HeartHandshake,
    step: "02",
    title: "Get matched",
    text: "We assign a background-checked, ID-verified caregiver who fits your location, schedule, and care needs.",
  },
  {
    icon: CalendarCheck,
    step: "03",
    title: "Book & pay securely",
    text: "Confirm the details and pay by card through Stripe. You get an email invoice and a receipt you can print anytime.",
  },
  {
    icon: Home,
    step: "04",
    title: "Care at your door",
    text: "Your caregiver arrives on time, follows your care notes, and your family gets updates. Rebook or reschedule from My Bookings.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-label="How GuardianNest works" className="scroll-mt-24 bg-accent-soft/50 py-14 md:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            How it works
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-ink md:text-4xl">
            From booking to bedside in four steps
          </h2>
        </Reveal>

        <Stagger className="relative mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div
            aria-hidden="true"
            className="absolute top-6 right-[12%] left-[12%] hidden border-t-2 border-dashed border-primary/30 lg:block"
          />
          {STEPS.map((step) => (
            <StaggerItem key={step.step}>
              <div className="relative text-center lg:text-left">
                <div className="relative z-10 mx-auto flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md lg:mx-0">
                  <step.icon className="size-5" strokeWidth={1.75} />
                </div>
                <p className="mt-4 text-xs font-bold tracking-widest text-primary">
                  STEP {step.step}
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

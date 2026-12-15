import { BadgeCheck, Fingerprint, Headset, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

const ITEMS = [
  {
    icon: ShieldCheck,
    title: "Background checks",
    text: "Every caregiver is screened before their first booking.",
  },
  {
    icon: Fingerprint,
    title: "ID verified",
    text: "National ID and contact details confirmed on file.",
  },
  {
    icon: BadgeCheck,
    title: "Trained & rated",
    text: "Care skills assessed; families rate every visit.",
  },
  {
    icon: Headset,
    title: "24/7 support",
    text: "A real person answers — day or night, anywhere in Bangladesh.",
  },
];

export function TrustStrip() {
  return (
    <section aria-label="Why families trust GuardianNest" className="border-y border-border bg-surface">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {ITEMS.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.08}>
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-primary">
                <item.icon className="size-5" strokeWidth={1.75} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-ink">{item.title}</h2>
                <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{item.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

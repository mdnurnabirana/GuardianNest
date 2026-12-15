"use client";

import { ArrowRight, CalendarCheck } from "lucide-react";
import { CountUp } from "@/components/motion/count-up";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { Button } from "@/components/ui/button";

export function MotionDemo() {
  return (
    <div className="space-y-8">
      <div className="rounded-lg border border-border bg-surface p-6">
        <p className="text-sm font-semibold text-ink">Scroll progress + custom cursor</p>
        <p className="mt-1 text-sm text-ink-muted">
          The 3px teal bar at the very top tracks scroll progress (public pages
          only). The trailing-ring cursor is active on this desktop page —
          move your pointer, hover the button below, then hover a text field.
          Native cursor is kept in dashboards/forms and on touch devices.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Magnetic>
            <Button className="min-h-11">
              Magnetic CTA demo
              <ArrowRight />
            </Button>
          </Magnetic>
          <span className="text-xs text-ink-muted">
            Magnetic pull: hero CTA only, max ~6px, desktop only.
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-surface p-5">
          <p className="text-3xl font-semibold text-ink tabular-nums">
            <CountUp to={500} suffix="+" />
          </p>
          <p className="mt-1 text-sm text-ink-muted">Happy families (count-up)</p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-5">
          <p className="text-3xl font-semibold text-ink tabular-nums">
            <CountUp to={4.9} decimals={1} />
          </p>
          <p className="mt-1 text-sm text-ink-muted">Average rating</p>
        </div>
        <div className="rounded-lg border border-border bg-surface p-5">
          <p className="text-3xl font-semibold text-ink tabular-nums">
            <CountUp to={350000} prefix="৳" />
          </p>
          <p className="mt-1 text-sm text-ink-muted">Revenue handled</p>
        </div>
      </div>

      <Stagger className="grid gap-4 sm:grid-cols-3">
        {[
          {
            title: "Reveal on scroll",
            text: "Fade + 16px rise, once, 450ms ease-out. Scroll this page to retrigger in Steps 05 sections.",
          },
          {
            title: "Stagger groups",
            text: "Cards/products stagger by 80ms — groups only, never whole pages of animation.",
          },
          {
            title: "Reduced motion safe",
            text: "prefers-reduced-motion disables parallax, marquee, cursor, count-up and smooth scroll.",
          },
        ].map((item) => (
          <StaggerItem key={item.title}>
            <SpotlightCard className="h-full p-5">
              <h3 className="font-serif text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-1 text-sm text-ink-muted">{item.text}</p>
            </SpotlightCard>
          </StaggerItem>
        ))}
      </Stagger>

      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-warm p-6">
          <div>
            <h3 className="font-serif text-xl font-semibold text-ink">
              Reveal block (scroll into view)
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              This panel faded/rise on entry. Transform + opacity only.
            </p>
          </div>
          <Button variant="outline" className="min-h-11">
            <CalendarCheck />
            Book a caregiver
          </Button>
        </div>
      </Reveal>
    </div>
  );
}

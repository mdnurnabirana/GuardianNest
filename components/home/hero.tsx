import { ArrowRight, BadgeCheck, ShieldCheck, Star } from "lucide-react";
import Link from "next/link";
import { BookingCard } from "@/components/home/booking-card";
import { HeroVisual } from "@/components/home/hero-visual";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import type { TrustStats } from "@/lib/caregivers/public";

export function Hero({ stats }: { stats: TrustStats }) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-24 size-80 rounded-full bg-warm blur-3xl"
      />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:py-24">
        <div>
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-sm font-semibold text-primary">
              <ShieldCheck className="size-4" />
              Background-checked caregivers · All across Bangladesh
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="mt-5 font-serif text-[clamp(2.5rem,5.5vw,4rem)] leading-[1.05] font-semibold text-ink">
              Care you can trust, booked in minutes.
            </h1>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">
              GuardianNest connects your family with verified caregivers for
              babies, elderly parents, and sick loved ones — hourly or daily,
              with secure payment and a written visit summary after every
              booking.
            </p>
          </Reveal>

          <Reveal delay={0.24}>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button asChild size="lg" className="min-h-12 px-6 text-base">
                  <Link href="/services">
                    Book a caregiver
                    <ArrowRight />
                  </Link>
                </Button>
              </Magnetic>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="min-h-12 bg-surface px-6 text-base"
              >
                <Link href="#caregivers">Meet our caregivers</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.32}>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
              {stats.averageRating ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="flex text-warning" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-4 fill-current" />
                    ))}
                  </span>
                  <span className="sr-only">Rated</span> {stats.averageRating.toFixed(1)} from {stats.reviewCount} review
                  {stats.reviewCount === 1 ? "" : "s"}
                </span>
              ) : null}
              {stats.verifiedCaregivers > 0 ? (
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="size-4 text-primary" />
                  {stats.verifiedCaregivers} verified caregivers
                </span>
              ) : null}
              {stats.completedVisits > 0 ? <span>{stats.completedVisits} visits completed</span> : null}
            </div>
          </Reveal>

          <Reveal delay={0.4} className="mt-8">
            <BookingCard />
          </Reveal>
        </div>

        <Reveal delay={0.15} y={24}>
          <HeroVisual />
        </Reveal>
      </div>
    </section>
  );
}

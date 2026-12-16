import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import servicesData from "@/data/services.json";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function CtaSection() {
  return (
    <section aria-label="Get started" className="pb-14 md:pb-20 lg:pb-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-xl bg-ink dark:bg-surface dark:ring-1 dark:ring-border px-6 py-12 text-center md:px-12 md:py-16">
            <p className="text-sm font-semibold tracking-wide text-primary-300 uppercase">
              Transparent pricing
            </p>
            <h2 className="mx-auto mt-3 max-w-2xl font-serif text-3xl font-semibold text-white md:text-4xl">
              Care from {formatPrice(servicesData[0].chargePerHour)} an hour —
              no surprises
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-secondary-200">
              {servicesData
                .map((s) => `${s.name.replace(" Service", "")} ${formatPrice(s.chargePerHour)}/hr`)
                .join(" · ")}
              . Daily rates available on every service.
            </p>
            <Button
              asChild
              size="lg"
              className="mt-8 min-h-12 bg-primary px-7 text-base text-primary-foreground hover:bg-primary-hover"
            >
              <Link href="/services">
                Book your first caregiver
                <ArrowRight />
              </Link>
            </Button>
            <p className="mt-4 text-sm text-secondary-300">
              Background-checked · Secure card payment · Cancel anytime from My Bookings
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

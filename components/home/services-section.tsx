import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ServiceCard } from "@/components/home/service-card";
import { Reveal } from "@/components/motion/reveal";
import servicesData from "@/data/services.json";
import type { ServiceItem } from "@/lib/types";
import { Button } from "@/components/ui/button";

export function ServicesSection() {
  const services = servicesData.filter((s) => s.isActive) as ServiceItem[];

  return (
    <section aria-label="Our services" className="py-14 md:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            Our services
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-ink md:text-4xl">
            Care for every stage of family life
          </h2>
          <p className="mt-3 text-ink-muted">
            Hourly help for a busy afternoon, or daily care for weeks at a
            time — choose the service, set the schedule, we handle the rest.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, i) => (
            <Reveal key={service.service_id} delay={i * 0.1} className="h-full">
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 text-center">
          <Button asChild variant="outline" size="lg" className="min-h-12 bg-surface">
            <Link href="/services">
              Compare all services
              <ArrowRight />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

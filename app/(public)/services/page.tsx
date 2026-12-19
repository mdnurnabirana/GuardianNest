import { Headset } from "lucide-react";
import type { Metadata } from "next";
import { ServiceCard } from "@/components/home/service-card";
import { Reveal } from "@/components/motion/reveal";
import servicesData from "@/data/services.json";
import type { ServiceItem } from "@/lib/types";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getSupport } from "@/lib/support";

export const metadata: Metadata = {
  title: "Our Services — GuardianNest",
  description:
    "Browse professional caregiving services including baby care, elderly care, and sick people care across Bangladesh. Hourly and daily rates, secure booking.",
};

export default async function ServicesPage() {
  const support = await getSupport();
  const activeServices = servicesData.filter(
    (service) => service.isActive,
  ) as ServiceItem[];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <PageHeader
        eyebrow="Our services"
        title="Caregiving services for every need"
        description="Choose hourly help for a busy afternoon or daily care for weeks at a time. Every service includes background-checked, ID-verified caregivers and a written visit summary."
      />

      {activeServices.length > 0 ? (
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {activeServices.map((service, i) => (
            <Reveal key={service.service_id} delay={i * 0.1} className="h-full">
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-12"
          icon={Headset}
          title="No services available right now"
          description="Please check back soon, or call us and we will help you find care."
        />
      )}

      <Reveal className="mt-12">
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl bg-accent-soft px-6 py-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-semibold text-ink">
              Not sure which service fits?
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Tell us about your family member and we will recommend the right
              level of care — no obligation.
            </p>
          </div>
          <a
            href={support.phoneHref}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <Headset className="size-4" />
            Talk to support
          </a>
        </div>
      </Reveal>
    </div>
  );
}

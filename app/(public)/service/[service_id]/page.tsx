import { ArrowRight, BadgeCheck, CalendarCheck, CircleCheck, Clock, HeartHandshake, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ServiceCard } from "@/components/home/service-card";
import { Reveal } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import servicesData from "@/data/services.json";
import { auth } from "@/lib/auth";
import type { ServiceItem } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type ServicePageParams = { params: Promise<{ service_id: string }> };

export async function generateMetadata({
  params,
}: ServicePageParams): Promise<Metadata> {
  const { service_id } = await params;
  const service = servicesData.find((s) => s.service_id === service_id);

  if (!service) {
    return { title: "Service Not Found — GuardianNest" };
  }

  return {
    title: `${service.name} — GuardianNest`,
    description: service.shortDescription,
    openGraph: {
      title: `${service.name} — GuardianNest`,
      description: service.shortDescription,
    },
  };
}

export default async function ServiceDetailPage({ params }: ServicePageParams) {
  const session = await auth();
  const { service_id } = await params;
  const service = servicesData.find(
    (s) => s.service_id === service_id,
  ) as ServiceItem | undefined;

  if (!service) {
    notFound();
  }

  const related = (servicesData.filter(
    (s) => s.service_id !== service.service_id && s.isActive,
  ) as ServiceItem[]);

  const bookHref = session
    ? `/booking/${service.service_id}`
    : `/login?callbackUrl=/booking/${service.service_id}`;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-primary">Home</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/services" className="hover:text-primary">Services</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-ink">
            {service.name}
          </li>
        </ol>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <Reveal>
            <div className="relative h-72 overflow-hidden rounded-xl shadow-lg sm:h-96">
              <Image
                src={service.image || service.imageUrl || ""}
                alt={service.name}
                fill
                priority
                sizes="(min-width: 1024px) 760px, 100vw"
                className="object-cover"
              />
              <span className="absolute top-4 left-4 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-ink backdrop-blur-sm">
                {service.category}
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <h1 className="mt-8 font-serif text-3xl font-semibold text-ink md:text-4xl">
              {service.name}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">
              {service.description}
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <h2 className="mt-10 font-serif text-2xl font-semibold text-ink">
              What&apos;s included
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {service.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 rounded-lg border border-border bg-surface p-4 text-[15px] text-ink"
                >
                  <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.12}>
          <div className="rounded-xl border border-border bg-surface p-6 shadow-sm lg:sticky lg:top-24">
            <h2 className="font-serif text-xl font-semibold text-ink">Pricing</h2>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-accent-soft p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  <Clock className="size-3.5" /> Hourly
                </p>
                <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
                  {formatPrice(service.chargePerHour)}
                </p>
              </div>
              <div className="rounded-lg bg-accent-soft p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  <CalendarCheck className="size-3.5" /> Daily
                </p>
                <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
                  {formatPrice(service.chargePerDay)}
                </p>
              </div>
            </div>

            <ul className="mt-5 space-y-2 text-sm text-ink-muted">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 shrink-0 text-primary" />
                Background-checked, ID-verified caregiver
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck className="size-4 shrink-0 text-primary" />
                Secure card payment with email invoice
              </li>
            </ul>

            <Button asChild size="lg" className="mt-6 min-h-12 w-full text-base">
              <Link href={bookHref}>
                {session ? "Book this service" : "Login to book"}
                <ArrowRight />
              </Link>
            </Button>
            <p className="mt-3 text-center text-xs text-ink-muted">
              No payment is taken until you confirm the booking details.
            </p>
            <Button asChild variant="outline" className="mt-4 min-h-11 w-full">
              <Link href={`/caregivers?type=${service.category}`}>
                <HeartHandshake />
                Meet {service.category} caregivers
              </Link>
            </Button>
          </div>
        </Reveal>
      </div>

      {related.length > 0 ? (
        <section aria-label="Related services" className="mt-20">
          <Reveal>
            <h2 className="font-serif text-2xl font-semibold text-ink md:text-3xl">
              You may also need
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {related.map((relatedService, i) => (
              <Reveal key={relatedService.service_id} delay={i * 0.1} className="h-full">
                <ServiceCard service={relatedService} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      <Reveal className="mt-20">
        <SpotlightCard className="bg-ink dark:bg-surface p-8 text-center md:p-12 [&_h2]:text-white">
          <h2 className="font-serif text-3xl font-semibold text-white">
            Ready to book {service.name.replace(" Service", "").toLowerCase()} care?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-secondary-200">
            Get matched with a verified caregiver today. Booking takes about
            two minutes.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-7 min-h-12 bg-primary px-7 text-base text-primary-foreground hover:bg-primary-hover"
          >
            <Link href={bookHref}>
              {session ? "Book now" : "Login to book"}
              <ArrowRight />
            </Link>
          </Button>
        </SpotlightCard>
      </Reveal>
    </div>
  );
}

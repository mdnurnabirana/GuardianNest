import { ArrowRight, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import type { ServiceItem } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function ServiceCard({ service }: { service: ServiceItem }) {
  const imageSrc = service.image || service.imageUrl || "";
  const categoryLabel =
    service.category === "child"
      ? "Babies & children"
      : service.category === "elderly"
        ? "Elderly companionship"
        : "Sick care at home";

  return (
    <SpotlightCard className="flex h-full flex-col">
      <div className="relative h-52 overflow-hidden">
        <Image
          src={imageSrc}
          alt={service.name}
          fill
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-ink backdrop-blur-sm">
          {categoryLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h2 className="font-serif text-xl font-semibold text-ink">{service.name}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {service.shortDescription}
        </p>

        <ul className="mt-4 space-y-1.5 text-sm text-ink">
          {service.features.slice(0, 3).map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-6">
          <div className="flex items-end justify-between gap-3 border-t border-border pt-4">
            <p className="text-sm whitespace-nowrap text-ink-muted">
              From{" "}
              <span className="text-base font-semibold text-ink tabular-nums">{formatPrice(service.chargePerHour)}</span>
              /hour
            </p>
            <p className="text-sm whitespace-nowrap text-ink-muted">
              <span className="font-semibold text-ink tabular-nums">{formatPrice(service.chargePerDay)}</span>/day
            </p>
          </div>
          <Button asChild className="mt-4 min-h-11 w-full">
            <Link href={`/service/${service.service_id}`}>
              View details
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </SpotlightCard>
  );
}

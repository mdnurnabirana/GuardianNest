import { ArrowRight, BadgeCheck, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FavouriteButton } from "@/components/dashboard/customer/favourite-button";
import { Reveal } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import {
  type FeaturedCaregiver,
} from "@/lib/constants/caregivers";
import { listPublicCaregivers } from "@/lib/caregivers/public";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function CaregiverCard({
  caregiver,
  showFavouriteToggle = false,
  favouriteInitial = false,
}: {
  caregiver: FeaturedCaregiver;
  showFavouriteToggle?: boolean;
  favouriteInitial?: boolean;
}) {
  return (
    <SpotlightCard className="flex h-full flex-col">
      <div className="relative h-60 overflow-hidden">
        <Image
          src={caregiver.image}
          alt={`${caregiver.name}, ${caregiver.role}`}
          fill
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-semibold text-ink backdrop-blur-sm">
          <Star className="size-3.5 fill-warning text-warning" />
          {caregiver.rating.toFixed(1)} ({caregiver.reviews})
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5">
          <h2 className="font-serif text-lg font-semibold text-ink">{caregiver.name}</h2>
          <BadgeCheck className="size-4 shrink-0 text-primary" aria-label="Verified" />
        </div>
        <p className="text-sm font-medium text-primary">{caregiver.role}</p>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-muted">
          <MapPin className="size-4 shrink-0" />
          {caregiver.location} · {caregiver.experienceYears} yrs experience
        </p>
        <div className="mt-4 flex items-end justify-between border-t border-border pt-4">
          <p className="text-sm text-ink-muted">
            From{" "}
            <span className="text-base font-semibold text-ink tabular-nums">
              {formatPrice(caregiver.hourlyRate)}
            </span>
            /hr
          </p>
          <div className="flex items-center gap-2">
            {showFavouriteToggle ? (
              <FavouriteButton
                caregiverId={caregiver.id}
                caregiverName={caregiver.name}
                initialFavourite={favouriteInitial}
              />
            ) : null}
            <Button asChild size="sm" className="min-h-10">
              <Link href={`/caregivers/${caregiver.id}`}>View profile</Link>
            </Button>
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}

export async function FeaturedCaregivers() {
  const caregivers = (await listPublicCaregivers().catch(() => []))
    .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
    .slice(0, 3);
  if (caregivers.length === 0) return null;
  return (
    <section id="caregivers" aria-label="Featured caregivers" className="scroll-mt-24 py-14 md:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">
              Featured caregivers
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ink md:text-4xl">
              People your family can rely on
            </h2>
            <p className="mt-3 text-ink-muted">
              Every caregiver is ID-verified, background-checked, and rated by
              the families they serve.
            </p>
          </div>
          <Button asChild variant="outline" className="min-h-11 bg-surface">
            <Link href="/caregivers">
              Meet all caregivers
              <ArrowRight />
            </Link>
          </Button>
        </Reveal>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {caregivers.map((caregiver, i) => (
            <Reveal key={caregiver.id} delay={i * 0.1} className="h-full">
              <CaregiverCard caregiver={caregiver} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

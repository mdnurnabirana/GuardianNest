import { ArrowLeft, BadgeCheck, MapPin, Star } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/motion/reveal";
import {
  featuredCaregivers,
  type FeaturedCaregiver,
} from "@/lib/constants/caregivers";
import connectDB from "@/lib/mongodb";
import { formatPrice } from "@/lib/utils";
import Booking from "@/models/Booking";
import CaregiverProfile from "@/models/CaregiverProfile";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const CATEGORY_SERVICE: Record<string, string> = {
  child: "baby-care",
  elderly: "elderly-care",
  sick: "sick-care",
};

const CATEGORY_ROLE: Record<string, string> = {
  child: "Baby Care Specialist",
  elderly: "Elderly Care Companion",
  sick: "Sick Care Assistant",
};

/**
 * Resolves a public caregiver by slug (placeholder data) or by user id
 * (real CaregiverProfile records edited in the caregiver dashboard).
 */
async function getCaregiver(id: string): Promise<FeaturedCaregiver | null> {
  const fromConstants = featuredCaregivers.find((c) => c.id === id);
  if (fromConstants) return fromConstants;
  if (!/^[0-9a-f]{24}$/i.test(id)) return null;

  await connectDB();
  const profile = await CaregiverProfile.findOne({ userId: id })
    .populate("userId", "name profileImage")
    .lean();
  if (!profile) return null;

  const bookings = await Booking.countDocuments({ caregiverId: id });
  const user = profile.userId as unknown as {
    name?: string;
    profileImage?: string | null;
  };
  const services = (profile.services ?? []) as string[];
  const category = (["child", "elderly", "sick"] as const).find((s) =>
    services.includes(s),
  ) ?? "elderly";

  return {
    id,
    name: user?.name ?? "GuardianNest Caregiver",
    role: CATEGORY_ROLE[category],
    category,
    rating: profile.ratingAvg ?? 0,
    reviews: profile.reviewCount ?? 0,
    bookings,
    location: profile.location || "Bangladesh",
    hourlyRate: profile.hourlyRate ?? 0,
    experienceYears: profile.experienceYears ?? 0,
    languages: profile.languages ?? [],
    image: user?.profileImage || featuredCaregivers[0].image,
    bio: profile.bio || "GuardianNest verified caregiver.",
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const caregiver = await getCaregiver(id);
  if (!caregiver) return { title: "Caregiver Not Found — GuardianNest" };
  return {
    title: `${caregiver.name} — ${caregiver.role} | GuardianNest`,
    description: `${caregiver.name} is a ${caregiver.role.toLowerCase()} in ${caregiver.location} with ${caregiver.experienceYears} years of experience. Rated ${caregiver.rating}/5 by families.`,
  };
}

export default async function CaregiverProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const caregiver = await getCaregiver(id);
  if (!caregiver) notFound();

  const serviceId = CATEGORY_SERVICE[caregiver.category];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      <Link
        href="/caregivers"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        All caregivers
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <Reveal>
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl shadow-lg">
            <Image
              src={caregiver.image}
              alt={`${caregiver.name}, ${caregiver.role}`}
              fill
              priority
              sizes="(min-width: 1024px) 440px, 100vw"
              className="object-cover"
            />
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1.5 text-sm font-semibold text-ink backdrop-blur-sm">
              <Star className="size-4 fill-warning text-warning" />
              {caregiver.rating.toFixed(1)} · {caregiver.reviews} reviews
            </span>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-3xl font-semibold text-ink md:text-4xl">
              {caregiver.name}
            </h1>
            <BadgeCheck className="size-6 shrink-0 text-primary" aria-label="Verified caregiver" />
          </div>
          <p className="mt-1 text-lg font-medium text-primary">{caregiver.role}</p>

          <dl className="mt-6 space-y-3 text-[15px]">
            <div className="flex items-center gap-2 text-ink">
              <MapPin className="size-4 shrink-0 text-ink-muted" />
              {caregiver.location}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-ink-muted">
              <span>
                <span className="font-semibold text-ink tabular-nums">{caregiver.experienceYears} years</span>{" "}
                experience
              </span>
              <span>
                <span className="font-semibold text-ink tabular-nums">{caregiver.bookings}</span>{" "}
                bookings completed
              </span>
              <span>{caregiver.languages.join(" · ")}</span>
            </div>
          </dl>

          <Separator className="my-6" />

          <h2 className="font-serif text-xl font-semibold text-ink">About {caregiver.name.split(" ")[0]}</h2>
          <p className="mt-2 leading-relaxed text-ink-muted">{caregiver.bio}</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            Identity and background checks are completed before GuardianNest
            caregivers accept their first booking, and families rate every
            visit.
          </p>

          <div className="mt-8 rounded-xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm text-ink-muted">Hourly rate</p>
                <p className="text-2xl font-bold text-ink tabular-nums">
                  {formatPrice(caregiver.hourlyRate)}
                  <span className="text-base font-normal text-ink-muted">/hour</span>
                </p>
              </div>
              <Button asChild size="lg" className="min-h-12">
                <Link href={`/service/${serviceId}`}>Book this service</Link>
              </Button>
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              Rates vary by hours and duration — you confirm the exact total
              before paying.
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

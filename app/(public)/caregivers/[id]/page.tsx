import { ArrowLeft, BadgeCheck, MapPin, Star } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FavouriteButton } from "@/components/dashboard/customer/favourite-button";
import { Reveal } from "@/components/motion/reveal";
import { auth } from "@/lib/auth";
import { getPublicCaregiver } from "@/lib/caregivers/public";
import connectDB from "@/lib/mongodb";
import { formatDate, formatPrice } from "@/lib/utils";
import Review from "@/models/Review";
import User from "@/models/User";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const CATEGORY_SERVICE: Record<string, string> = {
  child: "baby-care",
  elderly: "elderly-care",
  sick: "sick-care",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const caregiver = await getPublicCaregiver(id);
  if (!caregiver) return { title: "Caregiver Not Found — GuardianNest" };
  return {
    alternates: { canonical: `/caregivers/${id}` },
    title: `${caregiver.name} — ${caregiver.role} | GuardianNest`,
    description: `${caregiver.name} is a ${caregiver.role.toLowerCase()} in ${caregiver.location} with ${caregiver.experienceYears} years of experience. Rated ${caregiver.rating}/5 by families.`,
    openGraph: {
      title: `${caregiver.name} — ${caregiver.role} | GuardianNest`,
      description: caregiver.bio,
      images: [{ url: caregiver.image, alt: `${caregiver.name}, ${caregiver.role}` }],
    },
  };
}

export default async function CaregiverProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const caregiver = await getPublicCaregiver(id);
  if (!caregiver) notFound();

  const isDbCaregiver = /^[0-9a-f]{24}$/i.test(id);
  const serviceId = CATEGORY_SERVICE[caregiver.category];
  const bookingHref = isDbCaregiver
    ? `/booking/${serviceId}?caregiverId=${id}`
    : `/service/${serviceId}`;
  const bookingLabel = isDbCaregiver
    ? `Book ${caregiver.name.split(" ")[0]}`
    : "Book this service";

  const session = await auth();
  let isFavourite = false;
  if (session?.user?.id) {
    await connectDB();
    const user = await User.findById(session.user.id)
      .select("favouriteCaregiverIds")
      .lean();
    isFavourite = (user?.favouriteCaregiverIds ?? []).includes(id);
  }

  const reviews = isDbCaregiver
    ? await Review.find({ caregiverId: id, isHidden: { $ne: true } })
        .populate("customerId", "name")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    : [];

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: caregiver.name,
    jobTitle: caregiver.role,
    image: caregiver.image.startsWith("http")
      ? caregiver.image
      : `${process.env.NEXTAUTH_URL?.replace(/\/$/, "") || "http://localhost:3000"}${caregiver.image}`,
    address: caregiver.location,
    ...(caregiver.reviews > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: caregiver.rating,
            reviewCount: caregiver.reviews,
          },
        }
      : {}),
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
        }}
      />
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
              <div className="flex flex-wrap gap-2">
                {session ? (
                  <FavouriteButton
                    caregiverId={id}
                    caregiverName={caregiver.name}
                    initialFavourite={isFavourite}
                  />
                ) : (
                  <Button asChild variant="outline" size="lg" className="min-h-12">
                    <Link href={`/login?callbackUrl=${encodeURIComponent(`/caregivers/${id}`)}`}>
                      Login to save
                    </Link>
                  </Button>
                )}
                <Button asChild size="lg" className="min-h-12">
                  <Link href={bookingHref}>{bookingLabel}</Link>
                </Button>
              </div>
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              You confirm the exact total (service + platform fee) before
              paying. No payment is taken when you request the booking.
            </p>
          </div>

          {isDbCaregiver ? (
            <section aria-label="Family reviews" className="mt-10">
              <h2 className="font-serif text-xl font-semibold text-ink">Family reviews</h2>
              {reviews.length === 0 ? (
                <p className="mt-2 text-sm text-ink-muted">
                  No reviews yet — completed bookings can be rated by families.
                </p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {reviews.map((review) => {
                    const customer = review.customerId as unknown as
                      | { name?: string }
                      | undefined;
                    return (
                      <li key={String(review._id)} className="rounded-lg border border-border bg-surface p-4">
                        <p className="flex items-center gap-2 text-sm font-medium text-ink">
                          <span className="flex text-warning" aria-label={`Rated ${review.rating} out of 5`}>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={
                                  i < review.rating
                                    ? "size-3.5 fill-current"
                                    : "size-3.5 text-ink-muted/40"
                                }
                              />
                            ))}
                          </span>
                          {customer?.name ?? "A family"}
                          <span className="font-normal text-ink-muted">
                            · {formatDate(String(review.createdAt))}
                          </span>
                        </p>
                        {review.comment ? (
                          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                            “{review.comment}”
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          ) : null}
        </Reveal>
      </div>
    </div>
  );
}

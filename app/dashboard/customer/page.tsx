import { ArrowRight, CalendarCheck, Heart, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BookingActions } from "@/components/dashboard/customer/booking-actions";
import { FavouriteButton } from "@/components/dashboard/customer/favourite-button";
import {
  getCustomerBookings,
  getCustomerProfile,
  getFavouriteCaregivers,
  getReviewedBookingIds,
} from "@/lib/customer/data";
import { requireCustomerPage } from "@/lib/customer/page-guard";
import servicesData from "@/data/services.json";
import { formatDate, formatDuration, formatPrice } from "@/lib/utils";
import { WidgetBoard } from "@/components/dashboard/widget-board";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Greeting } from "@/components/ui/greeting";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPill } from "@/components/ui/status-pill";

export default async function CustomerOverviewPage() {
  const session = await requireCustomerPage("/dashboard/customer");
  const userId = session.user.id;
  const [bookings, profile, favourites, reviewedIds] = await Promise.all([
    getCustomerBookings(userId),
    getCustomerProfile(userId),
    getFavouriteCaregivers(userId),
    getReviewedBookingIds(userId),
  ]);

  const firstName = (profile?.name ?? session.user.name ?? "there").split(" ")[0];
  const upcoming = bookings.filter(
    (b) => b.status === "Confirmed" || b.status === "Pending",
  );
  const nextBooking = bookings.find(
    (b) => b.status === "Confirmed" || b.status === "Pending",
  );
  const pending = bookings.filter((b) => b.status === "Pending");
  const completed = bookings.filter((b) => b.status === "Completed");
  const reviewed = new Set(reviewedIds);

  return (
    <div className="space-y-6">
      <PageHeader
        title={<Greeting name={firstName} />}
        description={
          pending.length > 0
            ? `${pending.length} booking${pending.length === 1 ? " is" : "s are"} waiting for confirmation.`
            : nextBooking
              ? `Next up: ${nextBooking.serviceName}${nextBooking.scheduledDate ? ` on ${formatDate(nextBooking.scheduledDate)}` : ""}.`
              : "Nothing needs you today. Book care whenever you are ready."
        }
        actions={
          <Button asChild className="min-h-11">
            <Link href="/services">
              Book a caregiver
              <ArrowRight />
            </Link>
          </Button>
        }
      />

      <WidgetBoard
        scope="customer-overview"
        widgets={[
    { id: "next", label: "Next booking", node: (
      nextBooking ? (
        <section aria-label="Your next booking" className="rounded-lg border border-border bg-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-ink">
                Next booking · {nextBooking.serviceName}
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Booked {formatDate(nextBooking.createdAt)} · {formatDuration(nextBooking.duration)} · {formatPrice(nextBooking.totalCost)}
              </p>
            </div>
            <div className="flex gap-2">
              <StatusPill status={nextBooking.status} />
              <StatusPill status={nextBooking.paymentStatus} />
            </div>
          </div>

          <p className="mt-4 flex items-center gap-2 text-sm text-ink">
            <MapPin className="size-4 shrink-0 text-primary" />
            {nextBooking.location.area}, {nextBooking.location.city},{" "}
            {nextBooking.location.division}
            <span className="text-ink-muted">
              ·{" "}
              {nextBooking.caregiverId?.name
                ? `with ${nextBooking.caregiverId.name}`
                : "caregiver assignment in progress"}
            </span>
          </p>

          <div className="mt-5">
            <BookingActions
              bookingId={nextBooking._id}
              serviceId={nextBooking.serviceId}
              serviceName={nextBooking.serviceName}
              status={nextBooking.status}
              paymentStatus={nextBooking.paymentStatus}
              reviewed={reviewed.has(nextBooking._id)}
            />
          </div>
        </section>
      ) : (
        <EmptyState
          icon={CalendarCheck}
          title="No upcoming bookings"
          description="Book your first caregiver in about two minutes — hourly or daily, anywhere in Bangladesh."
          action={
            <Button asChild className="min-h-11">
              <Link href="/services">Browse services</Link>
            </Button>
          }
        />
      )
    ) },
    { id: "stats", label: "Key figures", node: (
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Upcoming bookings"
          value={upcoming.length}
          description="Pending + confirmed"
          icon={CalendarCheck}
        />
        <StatCard
          label="Completed care"
          value={completed.length}
          description="Bookings finished"
          icon={Star}
        />
        <StatCard
          label="Favourite caregivers"
          value={favourites.length}
          description="Saved for quick rebooking"
          icon={Heart}
        />
      </div>
    ) },
    { id: "activity", label: "Activity", node: (
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section aria-label="Open requests" className="rounded-lg border border-border bg-surface p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-ink">Open requests</h2>
            <Button asChild variant="ghost" size="sm" className="min-h-10">
              <Link href="/dashboard/customer/bookings">
                All bookings <ArrowRight />
              </Link>
            </Button>
          </div>
          {pending.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              Nothing pending right now. New booking requests will appear here.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {pending.slice(0, 4).map((booking) => (
                <li
                  key={booking._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-ink">{booking.serviceName}</p>
                    <p className="text-xs text-ink-muted tabular-nums">
                      {formatDate(booking.createdAt)} · {formatPrice(booking.totalCost)}
                    </p>
                  </div>
                  <StatusPill status={booking.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Book again" className="rounded-lg border border-border bg-surface p-6">
          <h2 className="text-xl font-semibold text-ink">Book again</h2>
          {completed.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              Services you have used before will appear here for one-tap
              rebooking.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {completed.slice(0, 3).map((booking) => {
                const service = servicesData.find(
                  (s) => s.service_id === booking.serviceId,
                );
                return (
                  <li key={booking._id} className="flex items-center gap-3">
                    {service?.image ? (
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg">
                        <Image
                          src={service.image}
                          alt=""
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </span>
                    ) : null}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-ink">
                        {booking.serviceName}
                      </span>
                      <span className="block text-xs text-ink-muted tabular-nums">
                        Last booked {formatDate(booking.createdAt)} ·{" "}
                        {formatPrice(booking.totalCost)}
                      </span>
                    </span>
                    <Button asChild variant="outline" size="sm" className="min-h-10 shrink-0">
                      <Link href={`/booking/${booking.serviceId}`}>Book again</Link>
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    ) },
    { id: "favourites", label: "Favourite caregivers", node: (
      <section aria-label="Favourite caregivers">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-ink">
            Your favourite caregivers
          </h2>
          <Button asChild variant="ghost" size="sm" className="min-h-10">
            <Link href="/caregivers">
              Browse all <ArrowRight />
            </Link>
          </Button>
        </div>
        {favourites.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">
            Tap the heart on any caregiver profile to save them here for
            quicker rebooking.
          </p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {favourites.slice(0, 6).map((caregiver) => (
              <li
                key={caregiver.id}
                className="flex items-center gap-2 rounded-full border border-border bg-surface py-1 pr-1 pl-3"
              >
                <Link
                  href={`/caregivers/${caregiver.id}`}
                  className="text-sm font-medium text-ink hover:text-primary"
                >
                  {caregiver.name}
                </Link>
                <FavouriteButton
                  caregiverId={caregiver.id}
                  caregiverName={caregiver.name}
                  initialFavourite
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    ) },
        ]}
      />
    </div>
  );
}

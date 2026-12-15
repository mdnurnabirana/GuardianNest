import { ArrowRight, Banknote, CalendarCheck, Star } from "lucide-react";
import Link from "next/link";
import { CaregiverBookingCard } from "@/components/dashboard/caregiver/booking-card";
import { RequestActions } from "@/components/dashboard/caregiver/request-actions";
import { ScheduleActions } from "@/components/dashboard/caregiver/schedule-actions";
import {
  getCaregiverBookings,
  getCaregiverEarnings,
  getCaregiverProfile,
  getCaregiverReviews,
} from "@/lib/caregiver/data";
import { requireCaregiverPage } from "@/lib/caregiver/page-guard";
import { formatPrice } from "@/lib/utils";
import { WidgetBoard } from "@/components/dashboard/widget-board";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Greeting } from "@/components/ui/greeting";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";

export default async function CaregiverOverviewPage() {
  const session = await requireCaregiverPage("/dashboard/caregiver");
  const userId = session.user.id;
  const [bookings, profile, reviews, earnings] = await Promise.all([
    getCaregiverBookings(userId),
    getCaregiverProfile(userId),
    getCaregiverReviews(userId),
    getCaregiverEarnings(userId),
  ]);

  const pending = bookings.filter((b) => b.status === "Pending");
  const confirmed = bookings.filter((b) => b.status === "Confirmed");
  const completed = bookings.filter((b) => b.status === "Completed");
  const visibleReviews = reviews.filter((r) => !r.isHidden);
  const ratingAvg = visibleReviews.length
    ? visibleReviews.reduce((sum, r) => sum + r.rating, 0) / visibleReviews.length
    : 0;
  const responded = bookings.filter((b) =>
    ["Confirmed", "Completed", "Cancelled"].includes(b.status),
  ).length;
  const accepted = bookings.filter((b) =>
    ["Confirmed", "Completed"].includes(b.status),
  ).length;
  const responseRate = responded ? Math.round((accepted / responded) * 100) : null;

  const firstName = (session.user.name ?? "there").split(" ")[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title={<Greeting name={firstName} />}
        description={
          pending.length > 0
            ? `${pending.length} request${pending.length === 1 ? "" : "s"} waiting for your answer.`
            : "No open requests. Your schedule and earnings are below."
        }
        actions={
          <Button asChild className="min-h-11">
            <Link href="/dashboard/caregiver/requests">
              Booking requests
              <ArrowRight />
            </Link>
          </Button>
        }
      />

      {pending.length > 0 ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning-soft bg-warning-soft/60 px-5 py-4"
        >
          <p className="text-sm font-medium text-ink">
            You have {pending.length} pending request{pending.length === 1 ? "" : "s"} waiting
            for your reply.
          </p>
          <Button asChild size="sm" className="min-h-10">
            <Link href="/dashboard/caregiver/requests">Review requests</Link>
          </Button>
        </div>
      ) : null}

      <WidgetBoard
        scope="caregiver-overview"
        widgets={[
    { id: "stats", label: "Key figures", node: (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Earnings this month"
          value={formatPrice(earnings.thisMonth)}
          description="From paid bookings"
          icon={Banknote}
          trend={earnings.byMonth.map((m) => m.total)}
          code="moss"
        />
        <StatCard
          label="Completed bookings"
          value={completed.length}
          description={`${bookings.length} assigned in total`}
          icon={CalendarCheck}
        />
        <StatCard
          label="Your rating"
          value={visibleReviews.length ? `${ratingAvg.toFixed(1)}/5` : "—"}
          description={`${visibleReviews.length} visible review(s)`}
          icon={Star}
        />
        <StatCard
          label="Response rate"
          value={responseRate === null ? "—" : `${responseRate}%`}
          description="Accepted vs declined requests"
          icon={CalendarCheck}
        />
      </div>
    ) },
    { id: "availability", label: "Availability", node: (
      <section aria-label="Availability summary" className="rounded-lg border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-ink">Availability</h2>
            <p className="mt-1 text-sm text-ink-muted">
              {profile
                ? profile.isActive
                  ? "You are accepting new bookings."
                  : "New bookings are paused on your profile."
                : "Complete your public profile to start receiving requests."}
              {profile?.services.length
                ? ` Services: ${profile.services.join(", ")}.`
                : ""}
            </p>
          </div>
          <Button asChild variant="outline" className="min-h-11">
            <Link href="/dashboard/caregiver/settings">
              {profile ? "Manage availability" : "Set up your profile"}
            </Link>
          </Button>
        </div>
      </section>
    ) },
    { id: "upcoming", label: "Upcoming bookings", node: (
      <section aria-label="Upcoming bookings">
        <h2 className="text-xl font-semibold text-ink">Upcoming bookings</h2>
        {confirmed.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={CalendarCheck}
            title="Nothing confirmed yet"
            description="Accepted requests will appear here as your upcoming schedule."
          />
        ) : (
          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            {confirmed.slice(0, 4).map((booking) => (
              <CaregiverBookingCard key={booking._id} booking={booking}>
                <ScheduleActions bookingId={booking._id} />
              </CaregiverBookingCard>
            ))}
          </div>
        )}
      </section>
    ) },
    { id: "waiting", label: "Waiting for your reply", node: (
      pending.length > 0 ? (
        <section aria-label="Pending requests preview">
          <h2 className="text-xl font-semibold text-ink">Waiting for your reply</h2>
          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            {pending.slice(0, 2).map((booking) => (
              <CaregiverBookingCard key={booking._id} booking={booking}>
                <RequestActions bookingId={booking._id} />
              </CaregiverBookingCard>
            ))}
          </div>
        </section>
      ) : null
    ) },
        ]}
      />
    </div>
  );
}

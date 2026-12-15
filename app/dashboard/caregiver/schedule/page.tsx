import { CalendarDays } from "lucide-react";
import { CaregiverBookingCard } from "@/components/dashboard/caregiver/booking-card";
import { ScheduleActions } from "@/components/dashboard/caregiver/schedule-actions";
import { getCaregiverBookings } from "@/lib/caregiver/data";
import { requireCaregiverPage } from "@/lib/caregiver/page-guard";
import { formatDate } from "@/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

function dayLabel(day: string) {
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  if (day === today) return `Today \u00b7 ${formatDate(day)}`;
  if (day === tomorrow) return `Tomorrow \u00b7 ${formatDate(day)}`;
  return formatDate(day);
}

export default async function CaregiverSchedulePage() {
  const session = await requireCaregiverPage("/dashboard/caregiver/schedule");
  const bookings = await getCaregiverBookings(session.user.id);
  const confirmed = bookings.filter((b) => b.status === "Confirmed");

  // Group by the visit date; older bookings without one fall back to booking date.
  const dayOf = (b: (typeof confirmed)[number]) => String(b.scheduledDate ?? b.createdAt).slice(0, 10);
  const byDay = new Map<string, typeof confirmed>();
  for (const booking of [...confirmed].sort((a, b) => dayOf(a).localeCompare(dayOf(b)))) {
    const day = dayOf(booking);
    const list = byDay.get(day) ?? [];
    list.push(booking);
    byDay.set(day, list);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Schedule"
        description="Confirmed bookings assigned to you, in order of visit date. Mark a booking completed when the visit is finished."
      />

      {confirmed.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No confirmed bookings"
          description="Accepted requests will appear here. Check Booking Requests for anything waiting on you."
        />
      ) : (
        <div className="space-y-8">
          {[...byDay.entries()].map(([day, dayBookings]) => (
            <section key={day} aria-label={`Bookings for ${formatDate(day)}`}>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
                {dayLabel(day)}
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-ink-muted tabular-nums">
                  {dayBookings.length} visit{dayBookings.length === 1 ? "" : "s"}
                </span>
              </h2>
              <div className="mt-3 grid gap-4 xl:grid-cols-2">
                {dayBookings.map((booking) => (
                  <CaregiverBookingCard key={booking._id} booking={booking}>
                    <ScheduleActions bookingId={booking._id} />
                  </CaregiverBookingCard>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

import { MapPin } from "lucide-react";
import type { ReactNode } from "react";
import type { CaregiverBooking } from "@/lib/caregiver/data";
import { formatDate, formatDuration, formatPrice } from "@/lib/utils";
import { BookingStub } from "@/components/ui/booking-stub";
import { CareTimeline } from "@/components/ui/care-timeline";
import { StatusPill } from "@/components/ui/status-pill";

export function CaregiverBookingCard({
  booking,
  children,
}: {
  booking: CaregiverBooking;
  children?: ReactNode;
}) {
  return (
    <BookingStub
      reference={booking._id.slice(-8).toUpperCase()}
      status={booking.status}
      dateLabel={`Booked ${formatDate(booking.createdAt)}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-ink">{booking.serviceName}</h3>
        <StatusPill status={booking.paymentStatus} />
      </div>
      <CareTimeline status={booking.status} className="mt-4" />

      <dl className="mt-4 space-y-1.5 text-sm text-ink-muted">
        <p>
          <span className="font-medium text-ink">Customer:</span>{" "}
          {booking.userId?.name ?? "Unknown"}
          {booking.userId?.email ? ` (${booking.userId.email})` : ""}
          {booking.userId?.contact ? ` · ${booking.userId.contact}` : ""}
        </p>
        <p className="tabular-nums">
          <span className="font-medium text-ink">Duration:</span> {formatDuration(booking.duration)}
          {booking.scheduledDate
            ? ` · ${formatDate(booking.scheduledDate)}`
            : ""}
        </p>
        {booking.careNotes ? (
          <p>
            <span className="font-medium text-ink">Care notes:</span> {booking.careNotes}
          </p>
        ) : null}
        <p className="flex items-center gap-1.5">
          <MapPin className="size-4 shrink-0" />
          {booking.location.address}, {booking.location.area},{" "}
          {booking.location.city}, {booking.location.division}
        </p>
        <p className="tabular-nums">
          <span className="font-medium text-ink">Total:</span> {formatPrice(booking.totalCost)}
          {booking.paidAt ? ` · Paid ${formatDate(booking.paidAt)}` : ""}
        </p>
        {booking.cancelReason ? (
          <p>
            <span className="font-medium text-ink">Note:</span> {booking.cancelReason}
          </p>
        ) : null}
      </dl>

      {children ? (
        <div className="mt-4 border-t border-border pt-4">{children}</div>
      ) : null}
    </BookingStub>
  );
}

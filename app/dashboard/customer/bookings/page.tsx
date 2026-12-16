import { BookingsList } from "@/components/dashboard/customer/bookings-list";
import { getCustomerBookings, getReviewedBookingIds } from "@/lib/customer/data";
import { requireCustomerPage } from "@/lib/customer/page-guard";
import { PageHeader } from "@/components/ui/page-header";

const PAYMENT_NOTICE: Record<string, string> = {
  cancelled: "Payment cancelled. Your booking is still unpaid.",
  failed: "The payment did not go through. Your booking is still unpaid.",
  unconfirmed: "We could not confirm that payment yet. If money left your account, contact support before paying again.",
};

export default async function CustomerBookingsPage({ searchParams }: { searchParams: Promise<{ payment?: string }> }) {
  const notice = PAYMENT_NOTICE[(await searchParams).payment ?? ""];
  const session = await requireCustomerPage("/dashboard/customer/bookings");
  const [bookings, reviewedIds] = await Promise.all([
    getCustomerBookings(session.user.id),
    getReviewedBookingIds(session.user.id),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Bookings"
        description="Track, pay for, cancel, and rebook your care bookings. Completed bookings can be rated — it helps the next family choose."
      />
      {notice ? (
        <p role="status" className="rounded-lg border border-border bg-accent-soft px-4 py-3 text-sm text-ink">
          {notice}
        </p>
      ) : null}
      <BookingsList bookings={bookings} reviewedIds={reviewedIds} />
    </div>
  );
}

import { BookingsList } from "@/components/dashboard/customer/bookings-list";
import { getCustomerBookings, getReviewedBookingIds } from "@/lib/customer/data";
import { requireCustomerPage } from "@/lib/customer/page-guard";
import { PageHeader } from "@/components/ui/page-header";

export default async function CustomerBookingsPage() {
  const session = await requireCustomerPage("/dashboard/customer/bookings");
  const [bookings, reviewedIds] = await Promise.all([
    getCustomerBookings(session.user.id),
    getReviewedBookingIds(session.user.id),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My care"
        title="My Bookings"
        description="Track, pay for, cancel, and rebook your care bookings. Completed bookings can be rated — it helps the next family choose."
      />
      <BookingsList bookings={bookings} reviewedIds={reviewedIds} />
    </div>
  );
}

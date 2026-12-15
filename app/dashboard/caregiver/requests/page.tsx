import { Inbox } from "lucide-react";
import { CaregiverBookingCard } from "@/components/dashboard/caregiver/booking-card";
import { RequestActions } from "@/components/dashboard/caregiver/request-actions";
import { getCaregiverBookings } from "@/lib/caregiver/data";
import { requireCaregiverPage } from "@/lib/caregiver/page-guard";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

export default async function CaregiverRequestsPage() {
  const session = await requireCaregiverPage("/dashboard/caregiver/requests");
  const bookings = await getCaregiverBookings(session.user.id);
  const pending = bookings.filter((b) => b.status === "Pending");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Caregiver workspace"
        title="Booking Requests"
        description="New bookings GuardianNest assigned to you. Accept to add them to your schedule, or decline with a note for our support team."
      />

      {pending.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No pending requests"
          description="When a family booking is assigned to you, it will appear here for your reply."
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {pending.map((booking) => (
            <CaregiverBookingCard key={booking._id} booking={booking}>
              <RequestActions bookingId={booking._id} />
            </CaregiverBookingCard>
          ))}
        </div>
      )}
    </div>
  );
}

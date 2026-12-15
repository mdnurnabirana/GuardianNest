import { BookingsTable } from "@/components/dashboard/admin/bookings-table";
import { listAdminBookings, listAdminCaregivers } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { PageHeader } from "@/components/ui/page-header";

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  await requireAdminPage("/dashboard/admin/bookings");
  const { search } = await searchParams;
  const [bookings, caregivers] = await Promise.all([
    listAdminBookings(),
    listAdminCaregivers(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Bookings"
        description="Every family booking across GuardianNest. Open a row to see details, assign a caregiver, or change its status."
      />
      <BookingsTable
        bookings={bookings}
        caregivers={caregivers.map((c) => ({
          id: String((c.userId as { _id?: string })._id ?? c.userId),
          name: c.userId?.name ?? "Caregiver",
        }))}
        initialSearch={search ?? ""}
      />
    </div>
  );
}

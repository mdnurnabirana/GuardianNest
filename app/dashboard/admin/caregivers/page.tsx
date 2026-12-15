import { HeartHandshake } from "lucide-react";
import { CaregiversTable } from "@/components/dashboard/admin/caregivers-table";
import { listAdminCaregivers } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

export default async function AdminCaregiversPage() {
  await requireAdminPage("/dashboard/admin/caregivers");
  const caregivers = await listAdminCaregivers();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Caregivers"
        description="Verify new caregiver profiles, review their details, and suspend profiles that should not receive bookings."
      />
      {caregivers.length === 0 ? (
        <EmptyState
          icon={HeartHandshake}
          title="No caregiver profiles yet"
          description="When caregivers complete their profiles, they will appear here for verification."
        />
      ) : (
        <CaregiversTable caregivers={caregivers} />
      )}
    </div>
  );
}

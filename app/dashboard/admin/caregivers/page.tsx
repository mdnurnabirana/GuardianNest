import { HeartHandshake } from "lucide-react";
import { CaregiverActions } from "@/components/dashboard/admin/caregiver-actions";
import { listAdminCaregivers, type AdminCaregiverRow } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";

export default async function AdminCaregiversPage() {
  await requireAdminPage("/dashboard/admin/caregivers");
  const caregivers = await listAdminCaregivers();

  const columns: DataTableColumn<AdminCaregiverRow>[] = [
    {
      key: "caregiver",
      header: "Caregiver",
      cell: (c) => (
        <div>
          <p className="font-medium text-ink">{c.userId?.name ?? "Unknown"}</p>
          <p className="text-xs text-ink-muted">{c.userId?.email ?? ""}</p>
        </div>
      ),
    },
    {
      key: "services",
      header: "Services",
      cell: (c) => (
        <div className="flex flex-wrap gap-1">
          {c.services.length ? (
            c.services.map((s) => (
              <Badge key={s} variant="secondary">
                {s}
              </Badge>
            ))
          ) : (
            <span className="text-ink-muted">—</span>
          )}
        </div>
      ),
    },
    { key: "location", header: "Location", cell: (c) => c.location || "—" },
    {
      key: "rate",
      header: "Rate",
      className: "tabular-nums",
      cell: (c) => (c.hourlyRate ? `${formatPrice(c.hourlyRate)}/hr` : "—"),
    },
    {
      key: "rating",
      header: "Rating",
      className: "tabular-nums",
      cell: (c) =>
        c.reviewCount > 0 ? `${c.ratingAvg.toFixed(1)} (${c.reviewCount})` : "No reviews",
    },
    { key: "bookings", header: "Bookings", className: "tabular-nums", cell: (c) => c.bookingsCount },
    {
      key: "verified",
      header: "Verified",
      cell: (c) =>
        c.verified ? (
          <StatusPill status="Completed" label="Verified" />
        ) : (
          <span className="text-sm text-ink-muted">Pending</span>
        ),
    },
    {
      key: "status",
      header: "Status",
      cell: (c) => (
        <StatusPill
          status={c.isActive ? "Confirmed" : "Cancelled"}
          label={c.isActive ? "Active" : "Suspended"}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      cell: (c) => (
        <CaregiverActions
          profileId={c._id}
          name={c.userId?.name ?? "Caregiver"}
          verified={c.verified}
          isActive={c.isActive}
          bio={c.bio}
          services={c.services}
          languages={c.languages}
          location={c.location}
          hourlyRate={c.hourlyRate}
          experienceYears={c.experienceYears}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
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
        <DataTable
          columns={columns}
          data={caregivers}
          getRowKey={(c) => c._id}
          emptyTitle="No caregiver profiles yet"
        />
      )}
    </div>
  );
}

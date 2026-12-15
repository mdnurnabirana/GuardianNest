"use client";

import { CaregiverActions } from "@/components/dashboard/admin/caregiver-actions";
import { Badge } from "@/components/ui/badge";
import { DataGrid, toColumnDefs, type GridColumn } from "@/components/ui/data-grid";
import { StatusPill } from "@/components/ui/status-pill";
import type { AdminCaregiverRow } from "@/lib/admin/data";
import { formatPrice } from "@/lib/utils";

const columns: GridColumn<AdminCaregiverRow>[] = [
  {
    key: "caregiver",
    header: "Caregiver",
    value: (c) => c.userId?.name ?? "",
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
    value: (c) => c.services.join(", "),
    cell: (c) => (
      <div className="flex flex-wrap gap-1">
        {c.services.length ? c.services.map((s) => <Badge key={s} variant="secondary">{s}</Badge>) : <span className="text-ink-muted">—</span>}
      </div>
    ),
  },
  { key: "location", header: "Location", value: (c) => c.location ?? "", cell: (c) => c.location || "—" },
  { key: "rate", header: "Rate", value: (c) => c.hourlyRate ?? 0, className: "tabular-nums", cell: (c) => (c.hourlyRate ? `${formatPrice(c.hourlyRate)}/hr` : "—") },
  {
    key: "rating",
    header: "Rating",
    value: (c) => c.ratingAvg ?? 0,
    className: "tabular-nums",
    cell: (c) => (c.reviewCount > 0 ? `${c.ratingAvg.toFixed(1)} (${c.reviewCount})` : "No reviews"),
  },
  { key: "bookings", header: "Bookings", value: (c) => c.bookingsCount, className: "tabular-nums", cell: (c) => c.bookingsCount },
  {
    key: "verified",
    header: "Verified",
    value: (c) => (c.verified ? "Verified" : "Pending"),
    cell: (c) => (c.verified ? <StatusPill status="Verified" /> : <StatusPill status="Pending" label="Awaiting review" />),
  },
  {
    key: "status",
    header: "Status",
    value: (c) => (c.isActive ? "Active" : "Suspended"),
    cell: (c) => <StatusPill status={c.isActive ? "Active" : "Cancelled"} label={c.isActive ? "Active" : "Suspended"} />,
  },
  {
    key: "actions",
    header: "Actions",
    hideable: false,
    className: "w-12",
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
const defs = toColumnDefs(columns);

export function CaregiversTable({ caregivers }: { caregivers: AdminCaregiverRow[] }) {
  return (
    <DataGrid
      columns={defs}
      data={caregivers}
      getRowId={(c) => c._id}
      searchText={(c) => [c.userId?.name, c.userId?.email, c.location, c.services.join(" ")].join(" ")}
      searchPlaceholder="Search caregiver, email, service, location…"
      exportFileName="caregivers"
      emptyTitle="No caregivers match"
    />
  );
}

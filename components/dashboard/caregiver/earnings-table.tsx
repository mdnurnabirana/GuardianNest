"use client";

import { DataGrid, toColumnDefs, type GridColumn } from "@/components/ui/data-grid";
import { StatusPill } from "@/components/ui/status-pill";
import type { CaregiverBooking } from "@/lib/caregiver/data";
import { formatDate, formatPrice } from "@/lib/utils";

const columns: GridColumn<CaregiverBooking>[] = [
  {
    key: "service",
    header: "Booking",
    value: (b) => b.serviceName,
    cell: (b) => (
      <div>
        <p className="font-medium text-ink">{b.serviceName}</p>
        <p className="text-xs text-ink-muted">#{b._id.slice(-8).toUpperCase()}</p>
      </div>
    ),
  },
  { key: "customer", header: "Customer", value: (b) => b.userId?.name ?? "", cell: (b) => b.userId?.name ?? "Unknown" },
  { key: "amount", header: "Amount", value: (b) => b.totalCost, className: "font-semibold tabular-nums", cell: (b) => formatPrice(b.totalCost) },
  { key: "status", header: "Status", value: (b) => b.status, cell: (b) => <StatusPill status={b.status} /> },
  {
    key: "payment",
    header: "Payment",
    value: (b) => b.paymentStatus,
    cell: (b) => (
      <div>
        <StatusPill status={b.paymentStatus} />
        {b.paidAt ? <p className="mt-1 text-xs text-ink-muted">{formatDate(b.paidAt)}</p> : null}
      </div>
    ),
  },
];
const defs = toColumnDefs(columns);

export function EarningsTable({ bookings }: { bookings: CaregiverBooking[] }) {
  return (
    <DataGrid
      columns={defs}
      data={bookings}
      getRowId={(b) => b._id}
      searchText={(b) => [b.serviceName, b._id, b.userId?.name].join(" ")}
      searchPlaceholder="Search booking or customer…"
      exportFileName="earnings"
      emptyTitle="No assigned bookings yet"
    />
  );
}

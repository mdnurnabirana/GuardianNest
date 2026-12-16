"use client";

import { DataGrid, toColumnDefs, type GridColumn } from "@/components/ui/data-grid";
import { StatusPill } from "@/components/ui/status-pill";
import type { AdminBooking } from "@/lib/admin/data";
import { formatDate, formatPrice } from "@/lib/utils";

const columns: GridColumn<AdminBooking>[] = [
  {
    key: "reference",
    header: "Booking",
    value: (b) => b.serviceName,
    cell: (b) => (
      <div>
        <p className="font-medium text-ink">{b.serviceName}</p>
        <p className="text-xs text-ink-muted">#{b._id.slice(-8).toUpperCase()}</p>
      </div>
    ),
  },
  {
    key: "customer",
    header: "Customer",
    value: (b) => b.userId?.name ?? "",
    cell: (b) => (
      <div>
        <p className="font-medium text-ink">{b.userId?.name ?? "Unknown"}</p>
        <p className="text-xs text-ink-muted">{b.userId?.email ?? ""}</p>
      </div>
    ),
  },
  { key: "amount", header: "Amount", value: (b) => b.totalCost, className: "font-semibold tabular-nums", cell: (b) => formatPrice(b.totalCost) },
  { key: "payment", header: "Payment", value: (b) => b.paymentStatus, cell: (b) => <StatusPill status={b.paymentStatus} /> },
  { key: "paidAt", header: "Paid date", value: (b) => b.paidAt ?? "", cell: (b) => (b.paidAt ? formatDate(b.paidAt) : "—") },
  {
    key: "stripe",
    header: "Reference",
    value: (b) => b.moneybagTransactionId ?? b.stripeSessionId ?? "",
    cell: (b) => <span className="block max-w-44 truncate font-mono text-xs text-ink-muted">{b.moneybagTransactionId ?? b.stripeSessionId ?? "—"}</span>,
  },
];
const defs = toColumnDefs(columns);

export function PaymentsTable({ bookings }: { bookings: AdminBooking[] }) {
  return (
    <DataGrid
      columns={defs}
      data={bookings}
      getRowId={(b) => b._id}
      searchText={(b) => [b.serviceName, b._id, b.userId?.name, b.userId?.email, b.stripeSessionId, b.moneybagTransactionId].join(" ")}
      searchPlaceholder="Search booking, customer, reference…"
      exportFileName="payments"
      emptyTitle="No payments yet"
    />
  );
}

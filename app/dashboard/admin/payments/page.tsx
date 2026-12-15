import { Banknote, CalendarClock, Wallet } from "lucide-react";
import { listAdminPayments, type AdminBooking } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { formatDate, formatPrice } from "@/lib/utils";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPill } from "@/components/ui/status-pill";

export default async function AdminPaymentsPage() {
  await requireAdminPage("/dashboard/admin/payments");
  const bookings = await listAdminPayments();

  const paid = bookings.filter((b) => b.paymentStatus === "Paid");
  const unpaid = bookings.filter((b) => b.paymentStatus !== "Paid");
  const collected = paid.reduce((sum, b) => sum + b.totalCost, 0);
  const outstanding = unpaid.reduce((sum, b) => sum + b.totalCost, 0);

  const columns: DataTableColumn<AdminBooking>[] = [
    {
      key: "reference",
      header: "Booking",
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
      cell: (b) => (
        <div>
          <p className="font-medium text-ink">{b.userId?.name ?? "Unknown"}</p>
          <p className="text-xs text-ink-muted">{b.userId?.email ?? ""}</p>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      className: "font-semibold tabular-nums",
      cell: (b) => formatPrice(b.totalCost),
    },
    {
      key: "payment",
      header: "Payment",
      cell: (b) => <StatusPill status={b.paymentStatus} />,
    },
    {
      key: "paidAt",
      header: "Paid date",
      cell: (b) => (b.paidAt ? formatDate(b.paidAt) : "—"),
    },
    {
      key: "stripe",
      header: "Stripe session",
      cell: (b) => (
        <span className="block max-w-44 truncate font-mono text-xs text-ink-muted">
          {b.stripeSessionId ?? "—"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Payments"
        description="Card payments via Stripe. A booking shows as Paid only after Stripe verifies it on our server (webhook / verify endpoint) — never from the success page alone."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Collected"
          value={formatPrice(collected)}
          description={`${paid.length} paid booking(s)`}
          icon={Banknote}
        />
        <StatCard
          label="Outstanding"
          value={formatPrice(outstanding)}
          description={`${unpaid.length} unpaid booking(s)`}
          icon={CalendarClock}
        />
        <StatCard
          label="Total bookings"
          value={bookings.length}
          description="All-time"
          icon={Wallet}
        />
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          title="No payments yet"
          description="Payments from paid bookings will be listed here with their Stripe references."
        />
      ) : (
        <DataTable
          columns={columns}
          data={bookings}
          getRowKey={(b) => b._id}
          emptyTitle="No payments yet"
        />
      )}
    </div>
  );
}

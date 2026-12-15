import { Banknote, CalendarCheck, Wallet } from "lucide-react";
import { RevenueChart } from "@/components/dashboard/admin/revenue-chart";
import { getCaregiverBookings, getCaregiverEarnings } from "@/lib/caregiver/data";
import { requireCaregiverPage } from "@/lib/caregiver/page-guard";
import { formatDate, formatPrice } from "@/lib/utils";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPill } from "@/components/ui/status-pill";
import type { CaregiverBooking } from "@/lib/caregiver/data";

export default async function CaregiverEarningsPage() {
  const session = await requireCaregiverPage("/dashboard/caregiver/earnings");
  const [earnings, bookings] = await Promise.all([
    getCaregiverEarnings(session.user.id),
    getCaregiverBookings(session.user.id),
  ]);

  const columns: DataTableColumn<CaregiverBooking>[] = [
    {
      key: "service",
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
      cell: (b) => b.userId?.name ?? "Unknown",
    },
    {
      key: "amount",
      header: "Amount",
      className: "font-semibold tabular-nums",
      cell: (b) => formatPrice(b.totalCost),
    },
    { key: "status", header: "Booking", cell: (b) => <StatusPill status={b.status} /> },
    {
      key: "payment",
      header: "Payment",
      cell: (b) => (
        <div>
          <StatusPill status={b.paymentStatus} />
          {b.paidAt ? (
            <p className="mt-1 text-xs text-ink-muted">{formatDate(b.paidAt)}</p>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Caregiver workspace"
        title="Earnings"
        description="Paid bookings assigned to you. Totals use the booking amount families paid; final payout timing is confirmed by GuardianNest support."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Earned this month" value={formatPrice(earnings.thisMonth)} icon={Banknote} />
        <StatCard label="Total earned" value={formatPrice(earnings.totalEarned)} icon={Wallet} />
        <StatCard label="Paid bookings" value={earnings.paidCount} icon={CalendarCheck} />
      </div>

      <section aria-label="Earnings by month" className="rounded-lg border border-border bg-surface p-6">
        <h2 className="font-serif text-xl font-semibold text-ink">Earnings by month</h2>
        <div className="mt-6">
          <RevenueChart data={earnings.byMonth} />
        </div>
      </section>

      <section aria-label="Booking earnings" className="rounded-lg border border-border bg-surface p-6">
        <h2 className="font-serif text-xl font-semibold text-ink">Bookings</h2>
        <div className="mt-4">
          {bookings.length === 0 ? (
            <EmptyState
              title="No assigned bookings yet"
              description="When GuardianNest assigns a booking to you, its earnings will be tracked here."
            />
          ) : (
            <DataTable
              columns={columns}
              data={bookings}
              getRowKey={(b) => b._id}
              emptyTitle="No assigned bookings yet"
            />
          )}
        </div>
      </section>
    </div>
  );
}

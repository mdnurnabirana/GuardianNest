import { Banknote, CalendarClock, Wallet } from "lucide-react";
import { PaymentsTable } from "@/components/dashboard/admin/payments-table";
import { listAdminPayments } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { formatPrice } from "@/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";

export default async function AdminPaymentsPage() {
  await requireAdminPage("/dashboard/admin/payments");
  const bookings = await listAdminPayments();

  const paid = bookings.filter((b) => b.paymentStatus === "Paid");
  const unpaid = bookings.filter((b) => b.paymentStatus !== "Paid");
  const collected = paid.reduce((sum, b) => sum + b.totalCost, 0);
  const outstanding = unpaid.reduce((sum, b) => sum + b.totalCost, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Card payments via Stripe. A booking shows as Paid only after Stripe verifies it on our server (webhook / verify endpoint) — never from the success page alone."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Collected"
          value={formatPrice(collected)}
          description={`${paid.length} paid booking(s)`}
          icon={Banknote}
          code="moss"
        />
        <StatCard
          label="Outstanding"
          value={formatPrice(outstanding)}
          description={`${unpaid.length} unpaid booking(s)`}
          icon={CalendarClock}
          code="saffron"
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
        <PaymentsTable bookings={bookings} />
      )}
    </div>
  );
}

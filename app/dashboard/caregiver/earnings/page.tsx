import { Banknote, CalendarCheck, Wallet } from "lucide-react";
import { RevenueAreaChart } from "@/components/dashboard/admin/overview-charts";
import { getCaregiverBookings, getCaregiverEarnings } from "@/lib/caregiver/data";
import { requireCaregiverPage } from "@/lib/caregiver/page-guard";
import { formatPrice } from "@/lib/utils";
import { EarningsTable } from "@/components/dashboard/caregiver/earnings-table";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";

export default async function CaregiverEarningsPage() {
  const session = await requireCaregiverPage("/dashboard/caregiver/earnings");
  const [earnings, bookings] = await Promise.all([
    getCaregiverEarnings(session.user.id),
    getCaregiverBookings(session.user.id),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Earnings"
        description="Paid bookings assigned to you. Totals use the booking amount families paid; final payout timing is confirmed by GuardianNest support."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Earned this month" value={formatPrice(earnings.thisMonth)} icon={Banknote} code="moss" trend={earnings.byMonth.map((m) => m.total)} />
        <StatCard label="Total earned" value={formatPrice(earnings.totalEarned)} icon={Wallet} code="cobalt" />
        <StatCard label="Paid bookings" value={earnings.paidCount} icon={CalendarCheck} code="saffron" trend={earnings.byMonth.map((m) => m.count)} />
      </div>

      <section aria-label="Earnings by month" className="rounded-lg border border-border bg-surface p-6">
        <h2 className="text-xl font-semibold text-ink">Earnings by month</h2>
        <div className="mt-6">
          <RevenueAreaChart data={earnings.byMonth} />
        </div>
      </section>

      <section aria-label="Booking earnings" className="rounded-lg border border-border bg-surface p-6">
        <h2 className="text-xl font-semibold text-ink">Bookings</h2>
        <div className="mt-4">
          {bookings.length === 0 ? (
            <EmptyState
              title="No assigned bookings yet"
              description="When GuardianNest assigns a booking to you, its earnings will be tracked here."
            />
          ) : (
            <EarningsTable bookings={bookings} />
          )}
        </div>
      </section>
    </div>
  );
}

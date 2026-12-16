import {
  ArrowRight,
  Banknote,
  CalendarCheck,
  HeartHandshake,
  Star,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { RevenueAreaChart, ServiceBars, StatusDonut } from "@/components/dashboard/admin/overview-charts";
import { getAdminStats } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { formatDate, formatPrice } from "@/lib/utils";
import { WidgetBoard } from "@/components/dashboard/widget-board";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { StatusPill } from "@/components/ui/status-pill";
import type { AdminBooking, AdminReviewRow } from "@/lib/admin/data";

function deltaText(delta: number | null, noun: string) {
  if (delta === null) return "No prior period to compare";
  return `${delta >= 0 ? "+" : ""}${delta}% ${noun}`;
}

export default async function AdminOverviewPage() {
  await requireAdminPage("/dashboard/admin");
  const stats = await getAdminStats();

  const recentColumns: DataTableColumn<AdminBooking>[] = [
    {
      key: "service",
      header: "Service",
      cell: (b) => (
        <div>
          <p className="font-medium text-ink">{b.serviceName}</p>
          <p className="text-xs text-ink-muted">{formatDate(b.createdAt)}</p>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (b) => b.userId?.name ?? "Unknown",
    },
    { key: "status", header: "Status", cell: (b) => <StatusPill status={b.status} /> },
    { key: "payment", header: "Payment", cell: (b) => <StatusPill status={b.paymentStatus} /> },
    {
      key: "total",
      header: "Total",
      className: "font-semibold tabular-nums",
      cell: (b) => formatPrice(b.totalCost),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description={
          stats.pendingBookings > 0
            ? `${stats.pendingBookings} pending booking${stats.pendingBookings === 1 ? " needs" : "s need"} confirming.`
            : "Nothing is waiting on you. Bookings, revenue and people at a glance."
        }
        actions={
          <Button asChild className="min-h-11">
            <Link href="/dashboard/admin/bookings">
              View all bookings
              <ArrowRight />
            </Link>
          </Button>
        }
      />

      <WidgetBoard
        scope="admin-overview"
        widgets={[
    { id: "stats", label: "Key figures", node: (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total bookings"
          value={stats.totalBookings}
          delta={deltaText(stats.totalBookingsDelta, "vs previous 30 days")}
          deltaTone={stats.totalBookingsDelta === null || stats.totalBookingsDelta >= 0 ? "up" : "down"}
          icon={CalendarCheck}
          trend={stats.revenueByMonth.map((m) => m.count)}
        />
        <StatCard
          label="Revenue collected"
          value={formatPrice(stats.revenue)}
          delta={deltaText(stats.revenueDelta, "vs previous 30 days")}
          deltaTone={stats.revenueDelta === null || stats.revenueDelta >= 0 ? "up" : "down"}
          icon={Banknote}
          code="moss"
          trend={stats.revenueByMonth.map((m) => m.total)}
        />
        <StatCard
          label="Active caregivers"
          value={stats.activeCaregivers}
          description="Profiles accepting bookings"
          icon={HeartHandshake}
          code="plum"
        />
        <StatCard
          label="New customers (30d)"
          value={stats.newCustomers}
          delta={deltaText(stats.newCustomersDelta, "vs previous 30 days")}
          deltaTone={stats.newCustomersDelta === null || stats.newCustomersDelta >= 0 ? "up" : "down"}
          icon={UserPlus}
          code="saffron"
        />
      </div>
    ) },
    { id: "trends", label: "Revenue and attention", node: (
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section aria-label="Revenue chart" className="rounded-lg border border-border bg-surface p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-xl font-semibold text-ink">Revenue</h2>
            <p className="text-sm text-ink-muted">Paid bookings · last 6 months</p>
          </div>
          <div className="mt-6">
            <RevenueAreaChart data={stats.revenueByMonth} />
          </div>
        </section>

        <section aria-label="Needs attention" className="rounded-lg border border-border bg-surface p-6">
          <h2 className="text-xl font-semibold text-ink">Needs attention</h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-warning-soft/60 px-4 py-3">
              <p className="text-sm font-medium text-ink">
                Pending bookings awaiting confirmation
              </p>
              <span className="text-lg font-bold text-warning tabular-nums">
                {stats.pendingBookings}
              </span>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink">Low-rating reviews (≤2★)</h3>
              {stats.lowRatingReviews.length === 0 ? (
                <p className="mt-2 text-sm text-ink-muted">
                  No low-rating reviews. 
                </p>
              ) : (
                <ul className="mt-2 space-y-2.5">
                  {stats.lowRatingReviews.map((review: AdminReviewRow) => (
                    <li key={review._id} className="rounded-lg border border-border p-3">
                      <p className="flex items-center gap-1 text-sm font-medium text-ink">
                        <Star className="size-4 fill-warning text-warning" />
                        {review.rating}/5 · {review.customerId?.name ?? "Customer"}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{review.comment}</p>
                    </li>
                  ))}
                </ul>
              )}
              <Button asChild variant="link" className="mt-2 px-0">
                <Link href="/dashboard/admin/reviews">Open reviews queue</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    ) },
    { id: "breakdown", label: "Breakdowns", node: (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section aria-label="Bookings by status" className="rounded-lg border border-border bg-surface p-6">
          <h2 className="text-base font-semibold text-ink">Bookings by status</h2>
          <div className="mt-4"><StatusDonut data={stats.bookingsByStatus} /></div>
        </section>
        <section aria-label="Bookings by service" className="rounded-lg border border-border bg-surface p-6">
          <h2 className="text-base font-semibold text-ink">Top services</h2>
          <div className="mt-4"><ServiceBars data={stats.bookingsByService} /></div>
        </section>
      </div>
    ) },
    { id: "recent", label: "Recent bookings", node: (
      <section aria-label="Recent bookings" className="rounded-lg border border-border bg-surface p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-ink">Recent bookings</h2>
          <Button asChild variant="ghost" size="sm" className="min-h-10">
            <Link href="/dashboard/admin/bookings">
              View all <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="mt-4">
          {stats.recentBookings.length === 0 ? (
            <EmptyState
              title="No bookings yet"
              description="New bookings from families will appear here first."
            />
          ) : (
            <DataTable
              columns={recentColumns}
              data={stats.recentBookings}
              getRowKey={(b) => b._id}
            />
          )}
        </div>
      </section>
    ) },
        ]}
      />
    </div>
  );
}

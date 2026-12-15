"use client";

import { CalendarClock, LayoutGrid, MapPin, Table2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BookingActions } from "@/components/dashboard/customer/booking-actions";
import type { CustomerBooking } from "@/lib/customer/data";
import { formatDate, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusPill } from "@/components/ui/status-pill";

import { cn } from "@/lib/utils";

const TABS = [
  { value: "all", label: "All" },
  { value: "Confirmed", label: "Upcoming" },
  { value: "Pending", label: "Pending" },
  { value: "Completed", label: "Completed" },
  { value: "Cancelled", label: "Cancelled" },
] as const;

export function BookingsList({
  bookings,
  reviewedIds,
}: {
  bookings: CustomerBooking[];
  reviewedIds: string[];
}) {
  const [tab, setTab] = useState<string>("all");
  const [view, setView] = useState<"cards" | "table">("cards");
  const reviewed = new Set(reviewedIds);

  const filtered =
    tab === "all" ? bookings : bookings.filter((b) => b.status === tab);
  const countFor = (value: string) =>
    value === "all" ? bookings.length : bookings.filter((b) => b.status === value).length;

  const columns: DataTableColumn<CustomerBooking>[] = [
    {
      key: "service",
      header: "Service",
      cell: (b) => (
        <div>
          <p className="font-medium text-ink">{b.serviceName}</p>
          <p className="text-xs text-ink-muted">#{b._id.slice(-8).toUpperCase()}</p>
        </div>
      ),
    },
    {
      key: "when",
      header: "Booked",
      cell: (b) => (
        <span className="tabular-nums">
          {b.duration.value} {b.duration.unit} · {formatDate(b.createdAt)}
        </span>
      ),
    },
    { key: "status", header: "Status", cell: (b) => <StatusPill status={b.status} /> },
    { key: "payment", header: "Payment", cell: (b) => <StatusPill status={b.paymentStatus} /> },
    {
      key: "total",
      header: "Total",
      className: "font-semibold tabular-nums",
      cell: (b) => formatPrice(b.totalCost),
    },
    {
      key: "actions",
      header: "Actions",
      cell: (b) => (
        <BookingActions
          bookingId={b._id}
          serviceId={b.serviceId}
          serviceName={b.serviceName}
          status={b.status}
          paymentStatus={b.paymentStatus}
          reviewed={reviewed.has(b._id)}
          compact
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex w-full min-w-0 flex-wrap gap-1 xl:w-auto" role="group" aria-label="Filter by status">
            {TABS.map((t) => (
              <button
                key={t.value}
                type="button"
                aria-pressed={tab === t.value}
                onClick={() => setTab(t.value)}
                className={cn(
                  "inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors",
                  tab === t.value
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-ink-muted hover:bg-accent-soft hover:text-ink",
                )}
              >
                {t.label} ({countFor(t.value)})
              </button>
            ))}
        </div>

        <div className="flex gap-1" role="group" aria-label="Booking view">
          <Button
            type="button"
            variant={view === "cards" ? "default" : "outline"}
            size="sm"
            className="min-h-10"
            aria-pressed={view === "cards"}
            onClick={() => setView("cards")}
          >
            <LayoutGrid /> Cards
          </Button>
          <Button
            type="button"
            variant={view === "table" ? "default" : "outline"}
            size="sm"
            className="min-h-10"
            aria-pressed={view === "table"}
            onClick={() => setView("table")}
          >
            <Table2 /> Table
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title={tab === "all" ? "No bookings yet" : "No bookings in this view"}
          description={
            tab === "all"
              ? "When you book a caregiver, your bookings will appear here."
              : "Try another status tab, or book a new service."
          }
          action={
            <Button asChild className="min-h-11">
              <Link href="/services">Book a caregiver</Link>
            </Button>
          }
        />
      ) : view === "cards" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((booking) => (
            <article
              key={booking._id}
              className="flex flex-col rounded-lg border border-border bg-surface p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-ink">
                    {booking.serviceName}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Ref #{booking._id.slice(-8).toUpperCase()} · Booked{" "}
                    {formatDate(booking.createdAt)}
                  </p>
                </div>
                <StatusPill status={booking.status} />
              </div>

              <dl className="mt-4 space-y-1.5 text-sm text-ink-muted">
                <p className="flex items-center gap-2">
                  <CalendarClock className="size-4 shrink-0" />
                  {booking.duration.value} {booking.duration.unit}
                  {booking.scheduledDate
                    ? ` · ${formatDate(booking.scheduledDate)}`
                    : ""}
                  {booking.caregiverId?.name
                    ? ` · with ${booking.caregiverId.name}`
                    : ""}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="size-4 shrink-0" />
                  {booking.location.area}, {booking.location.city},{" "}
                  {booking.location.division}
                </p>
              </dl>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <p className="text-base font-semibold text-ink tabular-nums">
                  {formatPrice(booking.totalCost)}
                </p>
                <StatusPill status={booking.paymentStatus} />
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                <BookingActions
                  bookingId={booking._id}
                  serviceId={booking.serviceId}
                  serviceName={booking.serviceName}
                  status={booking.status}
                  paymentStatus={booking.paymentStatus}
                  reviewed={reviewed.has(booking._id)}
                  compact
                />
                <Button asChild variant="outline" size="sm" className="min-h-10">
                  <Link href={`/booking/${booking.serviceId}`}>Book again</Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          getRowKey={(b) => b._id}
          emptyTitle="No bookings in this view"
        />
      )}
    </div>
  );
}

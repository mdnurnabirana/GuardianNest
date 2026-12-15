"use client";

import { CalendarClock, LayoutGrid, MapPin, Search, Table2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BookingActions } from "@/components/dashboard/customer/booking-actions";
import type { CustomerBooking } from "@/lib/customer/data";
import { formatDate, formatDuration, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DataGrid, toColumnDefs, type GridColumn } from "@/components/ui/data-grid";
import { Input } from "@/components/ui/input";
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
  const [query, setQuery] = useState("");
  const reviewed = new Set(reviewedIds);

  const haystack = (b: CustomerBooking) =>
    [b.serviceName, b._id, b.caregiverId?.name, b.location.area, b.location.city].join(" ").toLowerCase();
  const q = query.trim().toLowerCase();
  const filtered = (tab === "all" ? bookings : bookings.filter((b) => b.status === tab)).filter(
    (b) => view === "table" || !q || haystack(b).includes(q),
  );
  const countFor = (value: string) =>
    value === "all" ? bookings.length : bookings.filter((b) => b.status === value).length;

  const defs = useMemo(() => {
    const columns: GridColumn<CustomerBooking>[] = [
      {
        key: "service",
        header: "Service",
        value: (b) => b.serviceName,
        cell: (b) => (
          <div>
            <p className="font-medium text-ink">{b.serviceName}</p>
            <p className="text-xs text-ink-muted">#{b._id.slice(-8).toUpperCase()}</p>
          </div>
        ),
      },
      {
        key: "caregiver",
        header: "Caregiver",
        value: (b) => b.caregiverId?.name ?? "",
        cell: (b) => <span className="block max-w-[22ch] truncate">{b.caregiverId?.name ?? <span className="text-ink-muted">Assigning…</span>}</span>,
      },
      {
        key: "when",
        header: "Booked",
        value: (b) => b.createdAt,
        cell: (b) => (
          <span className="tabular-nums">
            {formatDuration(b.duration)} · {formatDate(b.createdAt)}
          </span>
        ),
      },
      { key: "status", header: "Status", value: (b) => b.status, cell: (b) => <StatusPill status={b.status} /> },
      { key: "payment", header: "Payment", value: (b) => b.paymentStatus, cell: (b) => <StatusPill status={b.paymentStatus} /> },
      { key: "total", header: "Total", value: (b) => b.totalCost, className: "font-semibold tabular-nums", cell: (b) => formatPrice(b.totalCost) },
      {
        key: "actions",
        header: "Actions",
        hideable: false,
        className: "w-12",
        cell: (b) => (
          <BookingActions
            bookingId={b._id}
            serviceId={b.serviceId}
            serviceName={b.serviceName}
            status={b.status}
            paymentStatus={b.paymentStatus}
            reviewed={reviewedIds.includes(b._id)}
            menu
          />
        ),
      },
    ];
    return toColumnDefs(columns);
  }, [reviewedIds]);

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

        <div className="flex flex-wrap items-center gap-2">
        {view === "cards" ? (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search service, caregiver, area…"
            aria-label="Search bookings"
            className="w-64 pl-9"
          />
        </div>
        ) : null}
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
                  <h3 className="text-lg font-semibold text-ink">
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
                  {formatDuration(booking.duration)}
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
        <DataGrid
          columns={defs}
          data={filtered}
          getRowId={(b) => b._id}
          exportFileName="my-bookings"
          emptyTitle="No bookings in this view"
        />
      )}
    </div>
  );
}

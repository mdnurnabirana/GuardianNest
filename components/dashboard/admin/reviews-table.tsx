"use client";

import { Star } from "lucide-react";
import { ReviewActions } from "@/components/dashboard/admin/review-actions";
import { Badge } from "@/components/ui/badge";
import { DataGrid, toColumnDefs, type GridColumn } from "@/components/ui/data-grid";
import type { AdminReviewRow } from "@/lib/admin/data";
import { cn, formatDate } from "@/lib/utils";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn("size-4", i < rating ? "fill-code-saffron text-code-saffron" : "text-ink-muted/40")} />
      ))}
      <span className="ml-1 text-sm font-medium text-ink tabular-nums">{rating}/5</span>
    </span>
  );
}

const columns: GridColumn<AdminReviewRow>[] = [
  { key: "rating", header: "Rating", value: (r) => r.rating, cell: (r) => <Stars rating={r.rating} /> },
  {
    key: "comment",
    header: "Review",
    value: (r) => r.comment ?? "",
    cell: (r) => <span className="block max-w-[40ch] truncate text-ink-muted" title={r.comment ?? undefined}>{r.comment || "—"}</span>,
  },
  {
    key: "customer",
    header: "Customer",
    value: (r) => r.customerId?.name ?? "",
    cell: (r) => (
      <div>
        <p className="max-w-[22ch] truncate font-medium text-ink">{r.customerId?.name ?? "Unknown"}</p>
        <p className="text-xs text-ink-muted">{r.bookingId?.serviceName ?? ""}</p>
      </div>
    ),
  },
  {
    key: "visibility",
    header: "Visibility",
    value: (r) => (r.isHidden ? "Hidden" : "Visible"),
    cell: (r) => (r.isHidden ? <Badge variant="destructive">Hidden</Badge> : <Badge variant="secondary">Visible</Badge>),
  },
  { key: "date", header: "Date", value: (r) => r.createdAt, cell: (r) => formatDate(r.createdAt) },
  { key: "actions", header: "Actions", hideable: false, className: "w-12", cell: (r) => <ReviewActions reviewId={r._id} isHidden={r.isHidden} /> },
];
const defs = toColumnDefs(columns);

export function ReviewsTable({ reviews }: { reviews: AdminReviewRow[] }) {
  return (
    <DataGrid
      columns={defs}
      data={reviews}
      getRowId={(r) => r._id}
      searchText={(r) => [r.comment, r.customerId?.name, r.bookingId?.serviceName].join(" ")}
      searchPlaceholder="Search review text or customer…"
      exportFileName="reviews"
      emptyTitle="No reviews match this filter"
    />
  );
}

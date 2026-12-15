import { Star } from "lucide-react";
import Link from "next/link";
import { ReviewActions } from "@/components/dashboard/admin/review-actions";
import { listAdminReviews, type AdminReviewRow } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "all", label: "All ratings" },
  { value: "5", label: "5★" },
  { value: "4", label: "4★" },
  { value: "3", label: "3★" },
  { value: "2", label: "2★" },
  { value: "1", label: "1★" },
] as const;

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            "size-4",
            i < rating ? "fill-warning text-warning" : "text-ink-muted/40",
          )}
        />
      ))}
      <span className="ml-1 text-sm font-medium text-ink tabular-nums">{rating}/5</span>
    </span>
  );
}

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ rating?: string }>;
}) {
  await requireAdminPage("/dashboard/admin/reviews");
  const { rating } = await searchParams;
  const reviews = await listAdminReviews(rating);
  const active = rating ?? "all";

  const columns: DataTableColumn<AdminReviewRow>[] = [
    { key: "rating", header: "Rating", cell: (r) => <Stars rating={r.rating} /> },
    {
      key: "comment",
      header: "Review",
      cell: (r) => (
        <span className="block max-w-md whitespace-normal text-ink-muted">
          {r.comment || "—"}
        </span>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (r) => (
        <div>
          <p className="font-medium text-ink">{r.customerId?.name ?? "Unknown"}</p>
          <p className="text-xs text-ink-muted">{r.bookingId?.serviceName ?? ""}</p>
        </div>
      ),
    },
    {
      key: "visibility",
      header: "Visibility",
      cell: (r) =>
        r.isHidden ? (
          <Badge variant="destructive">Hidden</Badge>
        ) : (
          <Badge variant="secondary">Visible</Badge>
        ),
    },
    { key: "date", header: "Date", cell: (r) => formatDate(r.createdAt) },
    {
      key: "actions",
      header: "Actions",
      cell: (r) => <ReviewActions reviewId={r._id} isHidden={r.isHidden} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Reviews"
        description="Family ratings after completed care. Hide anything inappropriate, or remove reviews that break the rules — hidden reviews stay out of public ratings."
      />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by rating">
        {FILTERS.map((filter) => (
          <Link
            key={filter.value}
            href={
              filter.value === "all"
                ? "/dashboard/admin/reviews"
                : `/dashboard/admin/reviews?rating=${filter.value}`
            }
            aria-current={active === filter.value ? "true" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
              active === filter.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-ink hover:bg-accent-soft",
            )}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews match"
          description="Reviews appear here after families complete a booking and rate their caregiver."
        />
      ) : (
        <DataTable
          columns={columns}
          data={reviews}
          getRowKey={(r) => r._id}
          emptyTitle="No reviews match this filter"
        />
      )}
    </div>
  );
}

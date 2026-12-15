import { Star } from "lucide-react";
import Link from "next/link";
import { ReviewsTable } from "@/components/dashboard/admin/reviews-table";
import { listAdminReviews } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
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

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ rating?: string }>;
}) {
  await requireAdminPage("/dashboard/admin/reviews");
  const { rating } = await searchParams;
  const reviews = await listAdminReviews(rating);
  const active = rating ?? "all";

  return (
    <div className="space-y-6">
      <PageHeader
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
              "inline-flex min-h-10 items-center rounded-md border px-3 text-sm font-medium transition-colors",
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
        <ReviewsTable reviews={reviews} />
      )}
    </div>
  );
}

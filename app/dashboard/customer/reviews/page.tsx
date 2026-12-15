import { Star } from "lucide-react";
import { MyReviewActions } from "@/components/dashboard/customer/my-review-actions";
import { getMyReviews } from "@/lib/customer/data";
import { requireCustomerPage } from "@/lib/customer/page-guard";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/utils";

export default async function CustomerReviewsPage() {
  const session = await requireCustomerPage("/dashboard/customer/reviews");
  const reviews = await getMyReviews(session.user.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Reviews"
        description="Ratings you have left after completed care. Hidden reviews are not shown publicly while our team reviews them."
      />

      {reviews.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Reviews left" value={reviews.length} icon={Star} code="saffron" />
          <StatCard
            label="Average rating given"
            value={`${(reviews.reduce((t, r) => t + r.rating, 0) / reviews.length).toFixed(1)}/5`}
            icon={Star}
          />
          <StatCard
            label="Hidden by GuardianNest"
            value={reviews.filter((r) => r.isHidden).length}
            description="Under review by our team"
            icon={Star}
            code="vermilion"
          />
        </div>
      ) : null}

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="After a booking is completed, you can rate your caregiver from My Bookings."
        />
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li
              key={review._id}
              className="rounded-lg border border-border bg-surface p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1" aria-label={`Rated ${review.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "size-4",
                          i < review.rating
                            ? "fill-warning text-warning"
                            : "text-ink-muted/40",
                        )}
                      />
                    ))}
                    <span className="ml-1 text-sm font-medium text-ink tabular-nums">
                      {review.rating}/5
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {review.bookingId?.serviceName ?? "Care booking"} ·{" "}
                    {formatDate(review.createdAt)}
                  </p>
                </div>
                {review.isHidden ? (
                  <Badge variant="destructive">Hidden by GuardianNest</Badge>
                ) : null}
              </div>

              {review.comment ? (
                <p className="mt-3 leading-relaxed text-ink">“{review.comment}”</p>
              ) : null}

              <div className="mt-4 border-t border-border pt-4">
                <MyReviewActions
                  reviewId={review._id}
                  bookingId={String(review.bookingId?._id ?? "")}
                  serviceName={review.bookingId?.serviceName}
                  rating={review.rating}
                  comment={review.comment}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

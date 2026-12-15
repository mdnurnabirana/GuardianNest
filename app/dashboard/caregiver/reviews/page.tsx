import { Star } from "lucide-react";
import { getCaregiverReviews } from "@/lib/caregiver/data";
import { requireCaregiverPage } from "@/lib/caregiver/page-guard";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/utils";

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
    </span>
  );
}

export default async function CaregiverReviewsPage() {
  const session = await requireCaregiverPage("/dashboard/caregiver/reviews");
  const reviews = await getCaregiverReviews(session.user.id);
  const visible = reviews.filter((r) => !r.isHidden);
  const average = visible.length
    ? visible.reduce((sum, r) => sum + r.rating, 0) / visible.length
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Caregiver workspace"
        title="Reviews"
        description="What families said after completed care with you. Hidden reviews are excluded from your public rating."
      />

      <section aria-label="Rating breakdown" className="rounded-lg border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center gap-4">
          <p className="font-serif text-4xl font-semibold text-ink tabular-nums">
            {visible.length ? average.toFixed(1) : "—"}
          </p>
          <div>
            <Stars rating={Math.round(average)} />
            <p className="mt-1 text-sm text-ink-muted">
              {visible.length} visible review{visible.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>
        <div className="mt-5 space-y-2">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = visible.filter((r) => r.rating === stars).length;
            const pct = visible.length ? Math.round((count / visible.length) * 100) : 0;
            return (
              <div key={stars} className="flex items-center gap-3 text-sm">
                <span className="w-8 shrink-0 font-medium text-ink tabular-nums">{stars}★</span>
                <div
                  className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted"
                  role="img"
                  aria-label={`${count} reviews with ${stars} stars`}
                >
                  <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-10 shrink-0 text-right text-ink-muted tabular-nums">{count}</span>
              </div>
            );
          })}
        </div>
      </section>

      {reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="After a family completes a booking with you, their rating will appear here."
        />
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review._id} className="rounded-lg border border-border bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Stars rating={review.rating} />
                  <p className="mt-1.5 text-sm text-ink-muted">
                    {review.customerId?.name ?? "A family"} ·{" "}
                    {review.bookingId?.serviceName ?? "Care booking"} ·{" "}
                    {formatDate(review.createdAt)}
                  </p>
                </div>
                {review.isHidden ? <Badge variant="destructive">Hidden</Badge> : null}
              </div>
              {review.comment ? (
                <p className="mt-3 leading-relaxed text-ink">“{review.comment}”</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

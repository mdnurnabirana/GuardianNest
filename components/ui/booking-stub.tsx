import type { ReactNode } from "react";
import { StatusPill } from "@/components/ui/status-pill";
import { cn } from "@/lib/utils";

/**
 * Card with a tear-off reference strip on top: ticket-stub notches and a
 * perforated divider (pure CSS), then the booking body.
 */
export function BookingStub({
  reference,
  status,
  dateLabel,
  children,
  className,
}: {
  reference: string;
  status: string;
  dateLabel: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article className={cn("relative flex flex-col overflow-hidden rounded-lg border border-border bg-surface", className)}>
      <div className="flex items-center justify-between gap-3 bg-accent-soft px-5 py-3">
        <div className="min-w-0">
          <p className="font-mono text-sm font-semibold tracking-wider text-ink tabular-nums">#{reference}</p>
          <p className="text-xs text-ink-muted">{dateLabel}</p>
        </div>
        <StatusPill status={status} />
      </div>
      <div className="relative h-0" aria-hidden="true">
        <span className="absolute top-0 right-3 left-3 border-t-2 border-dashed border-border" />
        <span className="absolute top-0 -left-2 size-4 -translate-y-1/2 rounded-full border border-border bg-background" />
        <span className="absolute top-0 -right-2 size-4 -translate-y-1/2 rounded-full border border-border bg-background" />
      </div>
      <div className="flex flex-1 flex-col p-5">{children}</div>
    </article>
  );
}

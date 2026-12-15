import { Check } from "lucide-react";
import { CODE_BG, STATUS_CODE } from "@/lib/status-code";
import { cn } from "@/lib/utils";

const STEPS = ["Requested", "Confirmed", "Visit", "Completed"] as const;

/** Reached step index per status; Cancelled/Disputed end the track early. */
const REACHED: Record<string, number> = { Pending: 0, Confirmed: 1, Completed: 3, Disputed: 1, Cancelled: 0 };

export function CareTimeline({ status, className }: { status: string; className?: string }) {
  const reached = REACHED[status] ?? 0;
  const ended = status === "Cancelled" || status === "Disputed";
  const endLabel = status === "Cancelled" ? "Cancelled" : "Disputed";
  const steps: string[] = ended ? [...STEPS.slice(0, reached + 1), endLabel] : [...STEPS];

  return (
    <ol className={cn("flex items-start", className)} aria-label={`Booking progress: ${status}`}>
      {steps.map((label, i) => {
        const isEnd = ended && i === steps.length - 1;
        const done = !isEnd && i <= reached;
        const current = !ended && i === reached && status !== "Completed";
        return (
          <li key={label} className="relative flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
            {i > 0 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-2 right-1/2 h-0.5 w-full -translate-y-1/2",
                  isEnd || i <= reached ? (isEnd ? CODE_BG[STATUS_CODE[status] ?? "ink"] : "bg-primary") : "bg-border",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 flex size-4 items-center justify-center rounded-full border-2 bg-surface",
                isEnd && cn("border-transparent", CODE_BG[STATUS_CODE[status] ?? "ink"]),
                done && "border-primary bg-primary text-primary-foreground",
                current && "border-primary ring-4 ring-primary/15",
                !done && !current && !isEnd && "border-border",
              )}
            >
              {done ? <Check className="size-2.5" strokeWidth={3} /> : null}
            </span>
            <span className={cn("text-[11px] leading-tight", done || current || isEnd ? "font-medium text-ink" : "text-ink-muted")}>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

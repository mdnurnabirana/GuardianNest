import { cn } from "@/lib/utils";

const STATUS_CLASSES: Record<string, string> = {
  Pending: "bg-warning-soft text-warning",
  Confirmed: "bg-info-soft text-info",
  Completed: "bg-success-soft text-success",
  Paid: "bg-success-soft text-success",
  Unpaid: "bg-warning-soft text-warning",
  Cancelled: "bg-danger-soft text-danger",
  Refunded: "bg-muted text-muted-foreground",
};

interface StatusPillProps {
  status: string;
  /** Optional display label when it differs from the status key (e.g. Active). */
  label?: string;
  className?: string;
}

export function StatusPill({ status, label, className }: StatusPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        STATUS_CLASSES[status] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {label ?? status}
    </span>
  );
}

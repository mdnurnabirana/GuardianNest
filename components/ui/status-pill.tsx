import { statusBg } from "@/lib/status-code";
import { cn } from "@/lib/utils";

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
        "inline-flex items-center gap-2 rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-medium whitespace-nowrap text-ink",
        className,
      )}
    >
      <span className={cn("h-3 w-1.5 rounded-[2px]", statusBg(status))} aria-hidden="true" />
      {label ?? status}
    </span>
  );
}

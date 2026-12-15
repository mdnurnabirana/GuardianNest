import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { CountUp } from "@/components/motion/count-up";
import { Sparkline } from "@/components/ui/sparkline";
import { cn } from "@/lib/utils";

const CODE_BG = {
  cobalt: "bg-code-cobalt",
  saffron: "bg-code-saffron",
  moss: "bg-code-moss",
  vermilion: "bg-code-vermilion",
  plum: "bg-code-plum",
} as const;

interface StatCardProps {
  label: string;
  value: ReactNode;
  delta?: string;
  deltaTone?: "up" | "down" | "neutral";
  icon?: LucideIcon;
  description?: string;
  /** Colour code for the catalog strip on the card's top edge. */
  code?: keyof typeof CODE_BG;
  /** Recent values (oldest first) drawn as a trend line under the figure. */
  trend?: number[];
  className?: string;
}

export function StatCard({
  label,
  value,
  delta,
  deltaTone = "neutral",
  icon: Icon,
  description,
  code = "cobalt",
  trend,
  className,
}: StatCardProps) {
  return (
    <div className={cn("rounded-lg border border-border bg-surface", className)}>
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[11px] font-medium tracking-[0.1em] text-ink-muted uppercase">
            <span className={cn("h-3 w-1.5 rounded-[2px]", CODE_BG[code])} aria-hidden="true" />
            {label}
          </p>
          {Icon ? <Icon className="size-4 text-ink-muted" strokeWidth={1.75} aria-hidden="true" /> : null}
        </div>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-ink tabular-nums">{typeof value === "number" ? <CountUp to={value} /> : value}</p>
        {delta ? (
          <p
            className={cn(
              "mt-1.5 text-xs font-medium",
              deltaTone === "up" && "text-success",
              deltaTone === "down" && "text-danger",
              deltaTone === "neutral" && "text-ink-muted",
            )}
          >
            {delta}
          </p>
        ) : null}
        {trend ? <Sparkline values={trend} className="mt-3" /> : null}
        {description ? <p className="mt-1.5 text-xs text-ink-muted">{description}</p> : null}
      </div>
    </div>
  );
}

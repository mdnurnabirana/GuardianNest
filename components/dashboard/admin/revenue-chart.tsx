import { formatPrice } from "@/lib/utils";

interface RevenueChartProps {
  data: Array<{ label: string; total: number; count: number }>;
}

/**
 * Dependency-free revenue bar chart (server-rendered divs).
 * Screen-reader fallback: visually-hidden table with the same values.
 */
export function RevenueChart({ data }: RevenueChartProps) {
  const max = Math.max(...data.map((d) => d.total), 0);

  return (
    <div>
      <div className="flex h-44 items-end gap-3 sm:gap-4" role="img" aria-label="Revenue from paid bookings over the last six months">
        {data.map((point) => {
          const heightPct = max === 0 ? 2 : Math.max(4, Math.round((point.total / max) * 100));
          return (
            <div key={point.label} className="flex flex-1 flex-col items-center justify-end gap-2">
              <span className="text-xs font-medium text-ink-muted tabular-nums">
                {point.total > 0 ? formatPrice(point.total) : "—"}
              </span>
              <div
                className="w-full max-w-14 rounded-t-md bg-primary/85 transition-colors hover:bg-primary"
                style={{ height: `${heightPct}%`, minHeight: 4 }}
                title={`${point.label}: ${formatPrice(point.total)} from ${point.count} paid booking(s)`}
              />
              <span className="text-xs text-ink-muted">{point.label}</span>
            </div>
          );
        })}
      </div>

      <table className="sr-only">
        <caption>Revenue by month (paid bookings)</caption>
        <thead>
          <tr>
            <th>Month</th>
            <th>Revenue</th>
            <th>Paid bookings</th>
          </tr>
        </thead>
        <tbody>
          {data.map((point) => (
            <tr key={point.label}>
              <td>{point.label}</td>
              <td>{formatPrice(point.total)}</td>
              <td>{point.count}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {max === 0 ? (
        <p className="mt-3 text-center text-sm text-ink-muted">
          No paid bookings yet — revenue will chart here as families pay.
        </p>
      ) : null}
    </div>
  );
}

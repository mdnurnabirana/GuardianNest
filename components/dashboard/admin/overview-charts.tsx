"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { statusVar } from "@/lib/status-code";
import { formatPrice } from "@/lib/utils";

const revenueConfig = { total: { label: "Revenue", color: "var(--code-cobalt)" } } satisfies ChartConfig;

const STATUS_COLOR = new Proxy({} as Record<string, string>, { get: (_t, k) => statusVar(String(k)) });

export function RevenueAreaChart({ data }: { data: Array<{ label: string; total: number; count: number }> }) {
  const empty = data.every((d) => d.total === 0);
  if (empty) {
    return (
      <div className="flex h-56 flex-col items-center justify-center rounded-md border border-dashed border-border text-center">
        <p className="font-medium text-ink">No paid bookings in the last 6 months</p>
        <p className="mt-1 max-w-xs text-sm text-ink-muted">Revenue appears here once a booking is paid.</p>
      </div>
    );
  }
  return (
    <div>
      <ChartContainer config={revenueConfig} className="h-56 w-full" role="img" aria-label="Revenue from paid bookings over the last six months">
        <AreaChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
          <defs>
            <linearGradient id="rev-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-total)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--color-total)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => (v >= 1000 ? `${v / 1000}k` : String(v))} />
          <ChartTooltip
            content={<ChartTooltipContent indicator="line" formatter={(v, _n, item) => (
              <span className="tabular-nums">
                {formatPrice(Number(v))} · {(item.payload as { count: number }).count} paid
              </span>
            )} />}
          />
          <Area dataKey="total" type="monotone" stroke="var(--color-total)" strokeWidth={2} fill="url(#rev-fill)" />
        </AreaChart>
      </ChartContainer>
      <table className="sr-only">
        <caption>Revenue by month (paid bookings)</caption>
        <thead><tr><th>Month</th><th>Revenue</th><th>Paid bookings</th></tr></thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}><td>{d.label}</td><td>{formatPrice(d.total)}</td><td>{d.count}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StatusDonut({ data }: { data: Array<{ status: string; count: number }> }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  const config = Object.fromEntries(data.map((d) => [d.status, { label: d.status, color: STATUS_COLOR[d.status] ?? "var(--ink-muted)" }])) satisfies ChartConfig;
  if (total === 0) return <p className="py-10 text-center text-sm text-ink-muted">No bookings yet.</p>;
  return (
    <div className="flex items-center gap-5">
      <ChartContainer config={config} className="aspect-square h-36 shrink-0" role="img" aria-label="Bookings by status">
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="status" />} />
          <Pie data={data} dataKey="count" nameKey="status" innerRadius={42} outerRadius={64} strokeWidth={2} stroke="var(--surface)">
            {data.map((d) => (
              <Cell key={d.status} fill={STATUS_COLOR[d.status] ?? "var(--ink-muted)"} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
      <ul className="min-w-0 flex-1 space-y-1.5 text-sm">
        {data.map((d) => (
          <li key={d.status} className="flex items-center gap-2">
            <span className="h-3 w-1.5 rounded-[2px]" style={{ background: STATUS_COLOR[d.status] ?? "var(--ink-muted)" }} aria-hidden="true" />
            <span className="text-ink">{d.status}</span>
            <span className="ml-auto text-ink-muted tabular-nums">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ServiceBars({ data }: { data: Array<{ service: string; count: number }> }) {
  const config = { count: { label: "Bookings", color: "var(--code-cobalt)" } } satisfies ChartConfig;
  if (data.length === 0) return <p className="py-10 text-center text-sm text-ink-muted">No bookings yet.</p>;
  return (
    <ChartContainer config={config} className="w-full" style={{ height: 40 + data.length * 36 }} role="img" aria-label="Bookings by service">
      <BarChart data={data} layout="vertical" margin={{ left: 0, right: 12 }}>
        <XAxis type="number" hide />
        <YAxis dataKey="service" type="category" tickLine={false} axisLine={false} width={120} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <Bar dataKey="count" fill="var(--color-count)" radius={3} barSize={16} />
      </BarChart>
    </ChartContainer>
  );
}

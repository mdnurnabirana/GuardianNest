import {
  Bell,
  CalendarCheck,
  ChevronDown,
  CircleCheck,
  Clock,
  Eye,
  HeartHandshake,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Mail,
  MapPin,
  Menu,
  PanelLeft,
  Pencil,
  Phone,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { notFound } from "next/navigation";
import { Bell as AnimatedBell } from "@/components/animate-ui/icons/bell";
import { MotionDemo } from "./motion-demo";
import { UiDemo } from "./ui-demo";

const coreColors = [
  { name: "background", token: "--background", hex: "#F7F9F7", usage: "bg-background" },
  { name: "surface / card", token: "--surface", hex: "#FFFFFF", usage: "bg-surface" },
  { name: "ink", token: "--ink", hex: "#0C2436", usage: "text-ink" },
  { name: "ink-muted", token: "--ink-muted", hex: "#5A6B78", usage: "text-ink-muted" },
  { name: "primary", token: "--primary", hex: "#0E7C7B", usage: "bg-primary" },
  { name: "primary-hover", token: "--primary-hover", hex: "#0B6665", usage: "hover:bg-primary-hover" },
  { name: "accent-soft", token: "--accent-soft", hex: "#E3F2F0", usage: "bg-accent-soft" },
  { name: "warm", token: "--warm", hex: "#F3E9DC", usage: "bg-warm" },
  { name: "border", token: "--border", hex: "#DFE8E6", usage: "border-border" },
];

const semanticColors = [
  { name: "success", token: "--success", soft: "--success-soft", hex: "#15803D" },
  { name: "warning", token: "--warning", soft: "--warning-soft", hex: "#B45309" },
  { name: "danger", token: "--danger", soft: "--danger-soft", hex: "#B91C1C" },
  { name: "info", token: "--info", soft: "--info-soft", hex: "#1D4ED8" },
];

const primaryScale = [
  { step: "50", hex: "#EEF7F6" },
  { step: "100", hex: "#D7ECEA" },
  { step: "200", hex: "#B5DCD9" },
  { step: "300", hex: "#84C2BF" },
  { step: "400", hex: "#4AA39E" },
  { step: "500", hex: "#0E7C7B" },
  { step: "600", hex: "#0B6665" },
  { step: "700", hex: "#095252" },
  { step: "800", hex: "#073F40" },
  { step: "900", hex: "#052E2F" },
];

const icons = [
  { Icon: LayoutDashboard, label: "LayoutDashboard" },
  { Icon: CalendarCheck, label: "CalendarCheck" },
  { Icon: Users, label: "Users" },
  { Icon: HeartHandshake, label: "HeartHandshake" },
  { Icon: ShieldCheck, label: "ShieldCheck" },
  { Icon: Star, label: "Star" },
  { Icon: Wallet, label: "Wallet" },
  { Icon: Settings, label: "Settings" },
  { Icon: LifeBuoy, label: "LifeBuoy" },
  { Icon: LogOut, label: "LogOut" },
  { Icon: Menu, label: "Menu" },
  { Icon: PanelLeft, label: "PanelLeft" },
  { Icon: Bell, label: "Bell" },
  { Icon: Search, label: "Search" },
  { Icon: ChevronDown, label: "ChevronDown" },
  { Icon: Plus, label: "Plus" },
  { Icon: Eye, label: "Eye" },
  { Icon: Pencil, label: "Pencil" },
  { Icon: Trash2, label: "Trash2" },
  { Icon: CircleCheck, label: "CircleCheck" },
  { Icon: Clock, label: "Clock" },
  { Icon: MapPin, label: "MapPin" },
  { Icon: Phone, label: "Phone" },
  { Icon: Mail, label: "Mail" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 font-serif text-2xl font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">
        GuardianNest · Step 02
      </p>
      <h1 className="mt-2 font-serif text-[clamp(2.25rem,5vw,3.75rem)] leading-tight font-semibold text-ink">
        Design System
      </h1>
      <p className="mt-3 max-w-2xl text-ink-muted">
        Trust navy + teal, light-first. Dev-only showcase — returns 404 in
        production and is deleted before launch (Step 15).
      </p>

      <Section title="Core colors">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {coreColors.map((c) => (
            <div
              key={c.name}
              className="overflow-hidden rounded-lg border border-border bg-surface"
            >
              <div className="h-16 border-b border-border" style={{ background: `var(${c.token})` }} />
              <div className="p-3">
                <p className="text-sm font-semibold text-ink">{c.name}</p>
                <p className="text-xs text-ink-muted">{c.hex}</p>
                <code className="mt-1 block text-[11px] text-primary">{c.usage}</code>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Primary scale (teal)">
        <div className="grid grid-cols-5 gap-2 lg:grid-cols-10">
          {primaryScale.map((s) => (
            <div key={s.step} className="text-center">
              <div
                className="h-12 rounded-md border border-border"
                style={{ background: s.hex }}
              />
              <p className="mt-1 text-xs font-medium text-ink">primary-{s.step}</p>
              <p className="text-[10px] text-ink-muted">{s.hex}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Semantic (status pills only)">
        <div className="flex flex-wrap gap-3">
          {semanticColors.map((s) => (
            <span
              key={s.name}
              className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium"
              style={{ background: `var(${s.soft})`, color: `var(${s.token})` }}
            >
              {s.name} · {s.hex}
            </span>
          ))}
          <span className="inline-flex items-center rounded-full bg-warning-soft px-3 py-1 text-sm font-medium text-warning">
            Pending
          </span>
          <span className="inline-flex items-center rounded-full bg-info-soft px-3 py-1 text-sm font-medium text-info">
            Confirmed
          </span>
          <span className="inline-flex items-center rounded-full bg-success-soft px-3 py-1 text-sm font-medium text-success">
            Paid
          </span>
          <span className="inline-flex items-center rounded-full bg-danger-soft px-3 py-1 text-sm font-medium text-danger">
            Cancelled
          </span>
        </div>
      </Section>

      <Section title="Typography">
        <div className="space-y-4 rounded-lg border border-border bg-surface p-6">
          <p className="font-serif text-[clamp(2rem,4vw,3rem)] leading-tight font-semibold text-ink">
            Fraunces display — care you can trust
          </p>
          <p className="font-serif text-2xl font-semibold text-ink">Fraunces heading 2</p>
          <p className="text-base text-ink">
            Inter body text for interfaces and long-form content. Booking a
            caregiver should feel calm, clear, and human.
          </p>
          <p className="text-sm text-ink-muted">
            Muted secondary text · stats use tabular numbers:{" "}
            <span className="font-semibold text-ink tabular-nums">৳3,500 · 128 bookings · 4.9 rating</span>
          </p>
        </div>
      </Section>

      <Section title="Buttons & cards (token examples)">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-primary min-h-11">
            Legacy btn-primary
          </button>
          <button type="button" className="btn btn-secondary min-h-11">
            Legacy btn-secondary
          </button>
          <button type="button" className="btn btn-ghost min-h-11">
            Ghost
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover active:scale-[.97]"
          >
            <CalendarCheck className="size-4" />
            Book a caregiver
          </button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-surface p-6">
            <h3 className="font-serif text-lg font-semibold text-ink">Token card</h3>
            <p className="mt-1 text-sm text-ink-muted">
              bg-surface · border-border · rounded-lg · p-6
            </p>
          </div>
          <div className="rounded-xl bg-warm p-6">
            <h3 className="font-serif text-lg font-semibold text-ink">Warm section</h3>
            <p className="mt-1 text-sm text-ink-muted">bg-warm — rare, for care-feel sections</p>
          </div>
        </div>
      </Section>

      <Section title="Base UI & wrappers (Step 04)">
        <UiDemo />
      </Section>

      <Section title="Icons — Lucide (single system)">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {icons.map(({ Icon, label }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-3"
            >
              <Icon className="size-5 text-ink" strokeWidth={1.75} />
              <span className="text-center text-[10px] leading-tight text-ink-muted">{label}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3 text-sm text-ink-muted">
          <AnimatedBell className="size-6 text-primary" />
          <span>
            Animate UI animated bell (Step 03 proof) — hover to animate.
          </span>
        </div>
      </Section>

      <Section title="Motion & interactions (Step 04b)">
        <MotionDemo />
      </Section>

      <Section title="Radius, motion & spacing">
        <div className="space-y-4 rounded-lg border border-border bg-surface p-6 text-sm text-ink">
          <div className="flex flex-wrap gap-3">
            <span className="rounded-sm border border-border bg-accent-soft px-3 py-2">rounded-sm 8px</span>
            <span className="rounded-md border border-border bg-accent-soft px-3 py-2">rounded-md 12px</span>
            <span className="rounded-lg border border-border bg-accent-soft px-3 py-2">rounded-lg 16px</span>
            <span className="rounded-xl border border-border bg-accent-soft px-3 py-2">rounded-xl 24px</span>
          </div>
          <p className="text-ink-muted">
            Durations <code className="text-primary">--dur-fast 150ms</code> ·{" "}
            <code className="text-primary">--dur-base 250ms</code> ·{" "}
            <code className="text-primary">--dur-slow 450ms</code> · easing{" "}
            <code className="text-primary">cubic-bezier(.22,1,.36,1)</code> — transform/opacity
            only; <code className="text-primary">prefers-reduced-motion</code> disables decorative
            animation globally.
          </p>
          <p className="text-ink-muted">
            Mobile-first: fluid type with clamp(), sections py-14 md:py-20 lg:py-24, page padding
            px-4 sm:px-6 lg:px-8, touch targets min-h-11 (44px).
          </p>
        </div>
      </Section>

      <Section title="Dark preview (scoped .dark)">
        <div className="dark rounded-xl p-6" style={{ background: "var(--background)", color: "var(--ink)" }}>
          <h3 className="font-serif text-xl font-semibold">Dark tokens</h3>
          <p className="mt-1 text-sm" style={{ color: "var(--ink-muted)" }}>
            Same token names — values switch under `.dark`. Toggled globally in Step 07.
          </p>
          <button
            type="button"
            className="mt-4 inline-flex min-h-11 items-center rounded-md px-5 text-sm font-semibold transition-colors"
            style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
          >
            Dark primary button
          </button>
        </div>
      </Section>
    </div>
  );
}

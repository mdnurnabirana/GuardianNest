"use client";

import {
  CalendarPlus,
  CheckCheck,
  Clock,
  Download,
  Home,
  Palette,
  Search,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ROLE_NAV } from "@/lib/constants/navigation";
import type { AppRole } from "@/lib/roles";

interface Entry {
  id: string;
  label: string;
  icon: LucideIcon;
  hint?: string;
  run: () => void;
}

interface Hits {
  customers: { id: string; name: string; email: string }[];
  caregivers: { id: string; name: string; email: string }[];
  bookings: { id: string; ref: string; serviceName: string; status: string }[];
}

const RECENT_KEY = "gn:palette-recent";

function readRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function downloadCsv(name: string, rows: (string | number)[][]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const blob = new Blob([rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/** Global ⌘K / Ctrl+K launcher: pages, role actions, record search, recents. */
export function CommandPalette({
  role,
  open,
  onOpenChange,
}: {
  role: AppRole;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Hits | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const [confirmAll, setConfirmAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const reqId = useRef(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) setRecent(readRecent());
    else {
      setQuery("");
      setHits(null);
    }
  }, [open]);

  // Admin record search, debounced; stale responses are dropped.
  useEffect(() => {
    if (role !== "admin" || query.trim().length < 2) {
      setHits(null);
      return;
    }
    const id = ++reqId.current;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        if (!res.ok) return;
        const data = (await res.json()) as Hits;
        if (id === reqId.current) setHits(data);
      } catch {
        /* palette stays usable without record hits */
      }
    }, 200);
    return () => clearTimeout(t);
  }, [query, role]);

  const remember = (id: string) => {
    const next = [id, ...readRecent().filter((r) => r !== id)].slice(0, 4);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  };

  const go = (href: string) => router.push(href);

  const confirmPending = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/bookings/confirm-pending", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success(data.count ? `${data.count} booking(s) confirmed` : "No pending bookings");
      setConfirmAll(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const exportBookings = async () => {
    try {
      const res = await fetch("/api/admin/bookings");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Export failed");
      type Row = { _id: string; serviceName: string; status: string; paymentStatus: string; totalCost: number; createdAt: string; userId?: { name?: string; email?: string } };
      downloadCsv("bookings.csv", [
        ["Reference", "Service", "Customer", "Email", "Status", "Payment", "Total", "Created"],
        ...(data.bookings as Row[]).map((b) => [
          b._id.slice(-8).toUpperCase(),
          b.serviceName,
          b.userId?.name ?? "",
          b.userId?.email ?? "",
          b.status,
          b.paymentStatus,
          b.totalCost,
          b.createdAt,
        ]),
      ]);
      toast.success("Bookings exported");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Export failed");
    }
  };

  const pages: Entry[] = ROLE_NAV[role].map((item) => ({
    id: `page:${item.href}`,
    label: item.label,
    icon: item.icon,
    run: () => go(item.href),
  }));

  const actions: Entry[] =
    role === "admin"
      ? [
          { id: "act:confirm-pending", label: "Confirm all pending bookings", icon: CheckCheck, run: () => setConfirmAll(true) },
          { id: "act:appearance", label: "Open appearance settings", icon: Palette, run: () => go("/dashboard/admin/settings") },
          { id: "act:export", label: "Export bookings CSV", icon: Download, run: exportBookings },
        ]
      : role === "customer"
        ? [
            { id: "act:book", label: "Book a caregiver", icon: CalendarPlus, run: () => go("/services") },
            { id: "act:latest", label: "Latest booking", icon: Clock, run: () => go("/dashboard/customer/bookings") },
          ]
        : [
            { id: "act:requests", label: "Review requests", icon: CheckCheck, run: () => go("/dashboard/caregiver/requests") },
            { id: "act:availability", label: "Mark availability", icon: Clock, run: () => go("/dashboard/caregiver/schedule") },
          ];

  const site: Entry = { id: "site:home", label: "Public website", icon: Home, run: () => go("/") };
  const lookup = new Map([...pages, ...actions, site].map((e) => [e.id, e]));
  const recentEntries = recent.map((id) => lookup.get(id)).filter((e): e is Entry => !!e);

  const pick = (e: Entry) => {
    remember(e.id);
    onOpenChange(false);
    e.run();
  };
  const row = (e: Entry, shortcut?: string) => (
    <CommandItem key={e.id} value={`${e.label} ${e.id}`} onSelect={() => pick(e)}>
      <e.icon />
      {e.label}
      {shortcut ? <CommandShortcut>{shortcut}</CommandShortcut> : null}
    </CommandItem>
  );

  const recordItem = (key: string, label: string, sub: string, href: string) => (
    <CommandItem
      key={key}
      value={`${label} ${sub} ${key}`}
      onSelect={() => {
        onOpenChange(false);
        go(href);
      }}
    >
      <Search />
      <span className="truncate">{label}</span>
      <span className="ml-auto truncate text-xs text-muted-foreground">{sub}</span>
    </CommandItem>
  );

  const hasRecords = !!hits && hits.customers.length + hits.caregivers.length + hits.bookings.length > 0;

  return (
    <>
      <CommandDialog filter={(value, search) => (value.toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0)} open={open} onOpenChange={onOpenChange} title="Command menu" description="Jump to a page or run an action">
        <CommandInput placeholder="Jump to a page, run an action…" value={query} onValueChange={setQuery} />
        <CommandList>
          <CommandEmpty>Nothing matches.</CommandEmpty>
          {recentEntries.length > 0 && !query ? (
            <>
              <CommandGroup heading="Recent">{recentEntries.map((e) => row(e))}</CommandGroup>
              <CommandSeparator />
            </>
          ) : null}
          <CommandGroup heading="Pages">{pages.map((e) => row(e))}</CommandGroup>
          <CommandGroup heading="Actions">{actions.map((e) => row(e))}</CommandGroup>
          {hasRecords && hits ? (
            <>
              {hits.customers.length ? (
                <CommandGroup heading="Customers">
                  {hits.customers.map((c) =>
                    recordItem(`c-${c.id}`, c.name, c.email, `/dashboard/admin/bookings?search=${encodeURIComponent(c.email)}`),
                  )}
                </CommandGroup>
              ) : null}
              {hits.caregivers.length ? (
                <CommandGroup heading="Caregivers">
                  {hits.caregivers.map((c) => recordItem(`g-${c.id}`, c.name, c.email, "/dashboard/admin/caregivers"))}
                </CommandGroup>
              ) : null}
              {hits.bookings.length ? (
                <CommandGroup heading="Bookings">
                  {hits.bookings.map((b) =>
                    recordItem(`b-${b.id}`, `#${b.ref} · ${b.serviceName}`, b.status, `/dashboard/admin/bookings?search=${b.ref}`),
                  )}
                </CommandGroup>
              ) : null}
            </>
          ) : null}
          <CommandGroup heading="Site">
            {row(site)}
          </CommandGroup>
        </CommandList>
        <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
          ↑↓ to move · Enter to open · Esc to close{role === "admin" ? " · type 2+ letters to search records" : ""}
        </p>
      </CommandDialog>
      <ConfirmDialog
        open={confirmAll}
        onOpenChange={setConfirmAll}
        onConfirm={confirmPending}
        title="Confirm all pending bookings?"
        description="Every booking currently marked Pending becomes Confirmed."
        confirmLabel="Confirm all"
        loading={busy}
      />
    </>
  );
}

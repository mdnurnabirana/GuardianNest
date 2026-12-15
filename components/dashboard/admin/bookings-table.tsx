"use client";

import { Eye } from "lucide-react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { AdminBooking } from "@/lib/admin/data";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { StatusPill } from "@/components/ui/status-pill";
import { cn } from "@/lib/utils";
import { formatDate, formatPrice } from "@/lib/utils";

const STATUS_TABS = ["all", "Pending", "Confirmed", "Completed", "Cancelled", "Disputed", "paid", "unpaid"] as const;

interface CaregiverOption {
  id: string;
  name: string;
}

export function BookingsTable({
  bookings,
  caregivers,
  initialSearch = "",
}: {
  bookings: AdminBooking[];
  caregivers: CaregiverOption[];
  initialSearch?: string;
}) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [tab, setTab] = useState<string>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selected, setSelected] = useState<AdminBooking | null>(null);
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const [assignId, setAssignId] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (tab === "paid" && b.paymentStatus !== "Paid") return false;
      if (tab === "unpaid" && b.paymentStatus !== "Unpaid") return false;
      if (!["all", "paid", "unpaid"].includes(tab) && b.status !== tab) return false;
      if (from && b.createdAt.slice(0, 10) < from) return false;
      if (to && b.createdAt.slice(0, 10) > to) return false;
      if (!q) return true;
      const haystack = [
        b.serviceName,
        b._id,
        b.userId?.name ?? "",
        b.userId?.email ?? "",
        b.location.city,
        b.location.district,
        b.location.division,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [bookings, tab, from, to, search]);

  const countFor = (value: string) =>
    value === "all"
      ? bookings.length
      : value === "paid"
        ? bookings.filter((b) => b.paymentStatus === "Paid").length
        : value === "unpaid"
          ? bookings.filter((b) => b.paymentStatus === "Unpaid").length
          : bookings.filter((b) => b.status === value).length;

  const applyStatus = async () => {
    if (!selected || !pendingStatus) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/bookings/${selected._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: pendingStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      toast.success(`Booking marked ${pendingStatus}`);
      setPendingStatus(null);
      setSelected(null);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const assignCaregiver = async () => {
    if (!selected || !assignId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/bookings/${selected._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caregiverId: assignId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Assignment failed");
      toast.success("Caregiver assigned");
      setSelected(null);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Assignment failed");
    } finally {
      setSaving(false);
    }
  };

  const columns: DataTableColumn<AdminBooking>[] = [
    {
      key: "service",
      header: "Service",
      cell: (b) => (
        <div>
          <p className="font-medium text-ink">{b.serviceName}</p>
          <p className="text-xs text-ink-muted">#{b._id.slice(-8).toUpperCase()}</p>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (b) => (
        <div>
          <p className="font-medium text-ink">{b.userId?.name ?? "Unknown"}</p>
          <p className="text-xs text-ink-muted">{b.userId?.email ?? ""}</p>
        </div>
      ),
    },
    {
      key: "schedule",
      header: "Schedule",
      cell: (b) => (
        <span className="tabular-nums">
          {b.duration.value} {b.duration.unit} · {formatDate(b.createdAt)}
        </span>
      ),
    },
    {
      key: "location",
      header: "Location",
      cell: (b) => `${b.location.city}, ${b.location.division}`,
    },
    { key: "status", header: "Status", cell: (b) => <StatusPill status={b.status} /> },
    { key: "payment", header: "Payment", cell: (b) => <StatusPill status={b.paymentStatus} /> },
    {
      key: "total",
      header: "Total",
      className: "font-semibold tabular-nums",
      cell: (b) => formatPrice(b.totalCost),
    },
    {
      key: "actions",
      header: "Actions",
      cell: (b) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-10"
          onClick={() => {
            setSelected(b);
            setAssignId("");
          }}
        >
          <Eye /> Details
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-52 flex-1 space-y-1.5">
          <Label htmlFor="booking-search">Search bookings</Label>
          <Input
            id="booking-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Service, customer, email, reference…"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="booking-from">From</Label>
          <Input id="booking-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="booking-to">To</Label>
          <Input id="booking-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by status">
        {STATUS_TABS.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
            className={cn(
              "inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium transition-colors",
              tab === value
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-ink-muted hover:bg-accent-soft hover:text-ink",
            )}
          >
            {value === "all" ? "All" : value} ({countFor(value)})
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        getRowKey={(b) => b._id}
        emptyTitle="No bookings match these filters"
        emptyDescription="Try a different search, status, or date range."
      />

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>
                  {selected.serviceName}{" "}
                  <span className="text-base font-normal text-ink-muted">
                    #{selected._id.slice(-8).toUpperCase()}
                  </span>
                </DialogTitle>
                <DialogDescription>
                  Booked {formatDate(selected.createdAt)} by {selected.userId?.name ?? "Unknown"}
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-2 text-sm sm:grid-cols-2">
                <p><span className="font-medium text-ink">Customer:</span> {selected.userId?.name ?? "—"} ({selected.userId?.email ?? ""})</p>
                <p><span className="font-medium text-ink">Contact:</span> {selected.userId?.contact ?? "—"}</p>
                <p><span className="font-medium text-ink">Duration:</span> {selected.duration.value} {selected.duration.unit}{selected.scheduledDate ? ` · ${formatDate(selected.scheduledDate)}` : ""}</p>
                {selected.careNotes ? (
                  <p className="sm:col-span-2"><span className="font-medium text-ink">Care notes:</span> {selected.careNotes}</p>
                ) : null}
                <p><span className="font-medium text-ink">Total:</span> {formatPrice(selected.totalCost)}</p>
                <p className="sm:col-span-2">
                  <span className="font-medium text-ink">Address:</span> {selected.location.address},{" "}
                  {selected.location.area}, {selected.location.city}, {selected.location.district},{" "}
                  {selected.location.division}
                </p>
                <p>
                  <span className="font-medium text-ink">Payment:</span>{" "}
                  <StatusPill status={selected.paymentStatus} />
                  {selected.paidAt ? (
                    <span className="text-ink-muted"> · {formatDate(selected.paidAt)}</span>
                  ) : null}
                </p>
                <p>
                  <span className="font-medium text-ink">Assigned caregiver:</span>{" "}
                  {selected.caregiverId?.name ?? "Unassigned"}
                </p>
                {selected.stripeSessionId ? (
                  <p className="truncate text-xs text-ink-muted sm:col-span-2">
                    Stripe session: {selected.stripeSessionId}
                  </p>
                ) : null}
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="assign-caregiver">Assign caregiver</Label>
                <div className="flex gap-2">
                  <Select value={assignId} onValueChange={setAssignId}>
                    <SelectTrigger id="assign-caregiver">
                      <SelectValue placeholder="Choose a caregiver" />
                    </SelectTrigger>
                    <SelectContent>
                      {caregivers.length === 0 ? (
                        <p className="px-3 py-2 text-sm text-ink-muted">
                          No caregiver accounts yet
                        </p>
                      ) : (
                        caregivers.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={!assignId || saving}
                    onClick={assignCaregiver}
                  >
                    Assign
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="flex flex-wrap gap-2">
                <span className="w-full text-sm font-medium text-ink">Change booking status</span>
                {["Confirmed", "Completed", "Cancelled", "Disputed"].map((status) => (
                  <Button
                    key={status}
                    type="button"
                    variant={status === "Cancelled" || status === "Disputed" ? "destructive" : "outline"}
                    disabled={selected.status === status || saving}
                    onClick={() => setPendingStatus(status)}
                  >
                    Mark {status.toLowerCase()}
                  </Button>
                ))}
                <StatusPill status={selected.status} className="self-center" />
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!pendingStatus}
        onOpenChange={(open) => !open && setPendingStatus(null)}
        onConfirm={applyStatus}
        title={`Mark booking as ${pendingStatus?.toLowerCase()}?`}
        description={
          pendingStatus === "Cancelled" || pendingStatus === "Disputed"
            ? "The customer will see this status in My Bookings. You can update it again later if needed."
            : "The customer will see this status in My Bookings."
        }
        confirmLabel={`Mark ${pendingStatus?.toLowerCase()}`}
        destructive={pendingStatus === "Cancelled" || pendingStatus === "Disputed"}
        loading={saving}
      />
    </div>
  );
}

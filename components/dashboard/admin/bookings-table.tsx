"use client";

import { Eye, KanbanSquare, Table2 } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { AdminBooking } from "@/lib/admin/data";
import { canTransition } from "@/lib/booking-transitions";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataGrid } from "@/components/ui/data-grid";
import { BookingsBoard, type BoardStatus } from "@/components/dashboard/admin/bookings-board";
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
import { formatDate, formatDuration, formatPrice } from "@/lib/utils";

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
  const [view, setView] = useState<"table" | "board">("table");
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [pendingMove, setPendingMove] = useState<{ booking: AdminBooking; to: BoardStatus } | null>(null);

  const live = useMemo(
    () => bookings.map((b) => (overrides[b._id] ? { ...b, status: overrides[b._id] as AdminBooking["status"] } : b)),
    [bookings, overrides],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return live.filter((b) => {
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
  }, [live, tab, from, to, search]);

  const countFor = (value: string) =>
    value === "all"
      ? live.length
      : value === "paid"
        ? live.filter((b) => b.paymentStatus === "Paid").length
        : value === "unpaid"
          ? live.filter((b) => b.paymentStatus === "Unpaid").length
          : live.filter((b) => b.status === value).length;

  const persistMove = async (booking: AdminBooking, to: BoardStatus) => {
    const prev = booking.status;
    setOverrides((o) => ({ ...o, [booking._id]: to }));
    try {
      const res = await fetch(`/api/admin/bookings/${booking._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: to }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      toast.success(`${booking.serviceName} moved to ${to}`);
      router.refresh();
    } catch (error) {
      setOverrides((o) => ({ ...o, [booking._id]: prev }));
      toast.error(error instanceof Error ? error.message : "Update failed. Moved back.");
    }
  };

  const requestMove = (booking: AdminBooking, to: BoardStatus) => {
    if (to === "Cancelled" || to === "Disputed") setPendingMove({ booking, to });
    else void persistMove(booking, to);
  };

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

  const columns: ColumnDef<AdminBooking, unknown>[] = [
    {
      id: "service",
      accessorFn: (b) => b.serviceName,
      header: "Service",
      meta: { label: "Service", csv: (b) => b.serviceName },
      cell: ({ row: { original: b } }) => (
        <div>
          <p className="font-medium text-ink">{b.serviceName}</p>
          <p className="text-xs text-ink-muted">#{b._id.slice(-8).toUpperCase()}</p>
        </div>
      ),
    },
    {
      id: "customer",
      accessorFn: (b) => b.userId?.name ?? "",
      header: "Customer",
      meta: { label: "Customer", csv: (b) => b.userId?.email ?? b.userId?.name },
      cell: ({ row: { original: b } }) => (
        <div>
          <p className="font-medium text-ink">{b.userId?.name ?? "Unknown"}</p>
          <p className="text-xs text-ink-muted">{b.userId?.email ?? ""}</p>
        </div>
      ),
    },
    {
      id: "booked",
      accessorFn: (b) => b.createdAt,
      header: "Booked",
      meta: { label: "Booked", csv: (b) => b.createdAt.slice(0, 10) },
      cell: ({ row: { original: b } }) => (
        <span className="tabular-nums">
          {formatDuration(b.duration)} · {formatDate(b.createdAt)}
        </span>
      ),
    },
    {
      id: "location",
      accessorFn: (b) => b.location.city,
      header: "Location",
      meta: { label: "Location", csv: (b) => `${b.location.city}, ${b.location.division}` },
      cell: ({ row: { original: b } }) => `${b.location.city}, ${b.location.division}`,
    },
    {
      id: "status",
      accessorFn: (b) => b.status,
      header: "Status",
      meta: { label: "Status", csv: (b) => b.status },
      cell: ({ row: { original: b } }) => <StatusPill status={b.status} />,
    },
    {
      id: "payment",
      accessorFn: (b) => b.paymentStatus,
      header: "Payment",
      meta: { label: "Payment", csv: (b) => b.paymentStatus },
      cell: ({ row: { original: b } }) => <StatusPill status={b.paymentStatus} />,
    },
    {
      id: "total",
      accessorFn: (b) => b.totalCost,
      header: "Total",
      meta: { label: "Total", csv: (b) => b.totalCost, className: "text-right font-semibold tabular-nums" },
      cell: ({ row: { original: b } }) => formatPrice(b.totalCost),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      enableHiding: false,
      cell: ({ row: { original: b } }) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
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
        <div className="space-y-1.5">
          <Label htmlFor="booking-from">From</Label>
          <DatePicker id="booking-from" value={from} onChange={setFrom} max={to || undefined} placeholder="Any date" clearable className="w-52" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="booking-to">To</Label>
          <DatePicker id="booking-to" value={to} onChange={setTo} min={from || undefined} placeholder="Any date" clearable className="w-52" />
        </div>
        <div className="ml-auto inline-flex rounded-md border border-input bg-surface p-0.5" role="group" aria-label="View">
          {([["table", Table2, "Table"], ["board", KanbanSquare, "Board"]] as const).map(([v, Icon, label]) => (
            <Button key={v} type="button" size="sm" variant={view === v ? "default" : "ghost"} aria-pressed={view === v} onClick={() => setView(v)}>
              <Icon /> {label}
            </Button>
          ))}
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
            {value === "all" ? "All" : value.charAt(0).toUpperCase() + value.slice(1)} ({countFor(value)})
          </button>
        ))}
      </div>

      {view === "table" ? (
        <DataGrid
          columns={columns}
          data={filtered}
          getRowId={(b) => b._id}
          searchText={(b) =>
            [b.serviceName, b._id, b.userId?.name, b.userId?.email, b.location.city, b.location.district, b.location.division].join(" ")
          }
          searchPlaceholder="Search service, customer, email, reference…"
          exportFileName="bookings"
          enableSelection
          bulkActions={(rows, clear) => (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={async () => {
                  await Promise.all(rows.filter((b) => b.status === "Pending").map((b) => persistMove(b, "Confirmed")));
                  clear();
                }}
              >
                Confirm pending
              </Button>
            </>
          )}
          emptyTitle="No bookings match these filters"
          emptyDescription="Try a different search, status, or date range."
        />
      ) : (
        <>
          <p className="text-xs text-ink-muted">Drag a card by its handle to change status. Cancelled and Disputed ask for confirmation.</p>
          <BookingsBoard bookings={filtered} onOpen={(b) => { setSelected(b); setAssignId(""); }} onMove={requestMove} />
        </>
      )}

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
                {selected.moneybagTransactionId || selected.stripeSessionId ? (
                  <p className="truncate text-xs text-ink-muted sm:col-span-2">
                    {selected.moneybagTransactionId ? `Moneybag: ${selected.moneybagTransactionId}` : `Stripe session: ${selected.stripeSessionId}`}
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
                    disabled={!canTransition(selected.status, status) || selected.status === status || saving}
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
    
      <ConfirmDialog
        open={!!pendingMove}
        onOpenChange={(open) => !open && setPendingMove(null)}
        onConfirm={() => {
          // Close at once: persistMove already updates the board optimistically and rolls back on error.
          const move = pendingMove;
          setPendingMove(null);
          if (move) void persistMove(move.booking, move.to);
        }}
        title={`Move to ${pendingMove?.to}?`}
        description={
          pendingMove?.to === "Cancelled"
            ? "The customer will see this status in My Bookings. A cancelled booking cannot be reopened."
            : "The customer will see this status in My Bookings. You can move it again later."
        }
        confirmLabel={`Mark ${pendingMove?.to.toLowerCase()}`}
        destructive
      />
    </div>
  );
}

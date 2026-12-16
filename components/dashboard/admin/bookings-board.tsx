"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  pointerWithin,
  rectIntersection,
  type CollisionDetection,
} from "@dnd-kit/core";
import { GripVertical, MapPin } from "lucide-react";
import { useState } from "react";
import type { AdminBooking } from "@/lib/admin/data";
import { StatusPill } from "@/components/ui/status-pill";
import { canTransition } from "@/lib/booking-transitions";
import { statusBg } from "@/lib/status-code";
import { cn, formatDate, formatPrice } from "@/lib/utils";

export const BOARD_STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled", "Disputed"] as const;
export type BoardStatus = (typeof BOARD_STATUSES)[number];

function CardBody({ b }: { b: AdminBooking }) {
  return (
    <>
      <p className="truncate text-sm font-medium text-ink">{b.serviceName}</p>
      <p className="truncate text-xs text-ink-muted">{b.userId?.name ?? "Unknown"} · #{b._id.slice(-8).toUpperCase()}</p>
      <p className="mt-2 flex items-center gap-1 text-xs text-ink-muted">
        <MapPin className="size-3" />
        {b.location.city}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ink tabular-nums">{formatPrice(b.totalCost)}</span>
        <StatusPill status={b.paymentStatus} />
      </div>
      <p className="mt-1.5 text-[11px] text-ink-muted">{formatDate(b.createdAt)}</p>
    </>
  );
}

function BoardCard({ booking, onOpen }: { booking: AdminBooking; onOpen: (b: AdminBooking) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: booking._id });
  return (
    <div
      ref={setNodeRef}
      className={cn("flex gap-1 rounded-md border border-border bg-surface p-2 shadow-sm", isDragging && "opacity-40")}
    >
      <button
        type="button"
        className="-ml-0.5 flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-ink-muted hover:bg-muted active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-primary"
        aria-label={`Drag ${booking.serviceName} booking to another status. Press space to pick up, arrow keys to move.`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>
      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onOpen(booking)}>
        <CardBody b={booking} />
      </button>
    </div>
  );
}

function Column({ status, items, onOpen, dragFrom }: { status: BoardStatus; items: AdminBooking[]; onOpen: (b: AdminBooking) => void; dragFrom: string | null }) {
  const blocked = dragFrom !== null && !canTransition(dragFrom, status);
  const { setNodeRef, isOver } = useDroppable({ id: status, disabled: blocked });
  return (
    <section
      ref={setNodeRef}
      aria-label={`${status} bookings`}
      className={cn(
        "flex w-72 shrink-0 flex-col rounded-lg border border-border bg-muted/60 transition-colors",
        isOver && "border-primary bg-accent-soft",
        blocked && "opacity-50",
      )}
    >
      <header className="flex items-center gap-2 border-b border-border px-3 py-2.5">
        <span className={cn("h-3.5 w-1.5 rounded-[2px]", statusBg(status))} aria-hidden="true" />
        <h3 className="text-sm font-semibold text-ink">{status}</h3>
        <span className="ml-auto text-xs text-ink-muted tabular-nums">{items.length}</span>
      </header>
      <div className="flex max-h-[60vh] min-h-24 flex-1 flex-col gap-2 overflow-y-auto p-2">
        {items.length === 0 ? (
          <p className="m-auto py-6 text-center text-xs text-ink-muted">{blocked ? "Not allowed from this status" : "Drop a booking here"}</p>
        ) : (
          items.map((b) => <BoardCard key={b._id} booking={b} onOpen={onOpen} />)
        )}
      </div>
    </section>
  );
}

/** Drop where the pointer is; fall back to overlap for keyboard dragging. */
const underPointer: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length ? hits : rectIntersection(args);
};

export function BookingsBoard({
  bookings,
  onOpen,
  onMove,
}: {
  bookings: AdminBooking[];
  onOpen: (b: AdminBooking) => void;
  /** Request a status change; the parent confirms and persists it. */
  onMove: (b: AdminBooking, to: BoardStatus) => void;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );
  const active = bookings.find((b) => b._id === activeId) ?? null;

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const booking = bookings.find((b) => b._id === e.active.id);
    const to = e.over?.id as BoardStatus | undefined;
    if (booking && to && BOARD_STATUSES.includes(to) && booking.status !== to) onMove(booking, to);
  };

  return (
    <DndContext sensors={sensors} collisionDetection={underPointer} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setActiveId(null)}>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {BOARD_STATUSES.map((s) => (
          <Column key={s} status={s} items={bookings.filter((b) => b.status === s)} onOpen={onOpen} dragFrom={active?.status ?? null} />
        ))}
      </div>
      <DragOverlay>
        {active ? (
          <div className="w-72 rounded-md border border-primary bg-surface p-3 shadow-lg">
            <CardBody b={active} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

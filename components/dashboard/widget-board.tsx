"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Eye, EyeOff, GripVertical, LayoutGrid, RotateCcw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface Widget {
  id: string;
  label: string;
  node: ReactNode;
}

interface Layout {
  order: string[];
  hidden: string[];
}

function Row({ widget, index, editing, hidden, onToggle }: { widget: Widget; index: number; editing: boolean; hidden: boolean; onToggle: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: widget.id, disabled: !editing });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, animationDelay: `${Math.min(index, 4) * 50}ms` }}
      className={cn("gn-rise", editing && "relative rounded-lg border border-dashed border-primary/40 p-2", isDragging && "z-10 scale-[1.01] opacity-90 shadow-lg")}
    >
      {editing ? (
        <div className="mb-2 flex items-center gap-2 text-sm">
          <button
            type="button"
            className="flex size-8 cursor-grab touch-none items-center justify-center rounded text-ink-muted hover:bg-muted active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-primary"
            aria-label={`Reorder ${widget.label}. Press space, then arrow keys.`}
            {...attributes}
            {...listeners}
          >
            <GripVertical className="size-4" />
          </button>
          <span className="font-medium text-ink">{widget.label}</span>
          <Button type="button" variant="ghost" size="sm" className="ml-auto" onClick={onToggle} aria-pressed={hidden}>
            {hidden ? <EyeOff /> : <Eye />} {hidden ? "Hidden" : "Shown"}
          </Button>
        </div>
      ) : null}
      <div className={cn(hidden && editing && "pointer-events-none opacity-40")} inert={hidden && editing ? true : undefined}>
        {widget.node}
      </div>
    </div>
  );
}

/**
 * Reorderable, hideable dashboard sections. The layout is per browser
 * (localStorage) and never blocks the default render.
 */
export function WidgetBoard({ scope, widgets }: { scope: string; widgets: Widget[] }) {
  const storageKey = `gn-widgets:${scope}`;
  const defaults: Layout = { order: widgets.map((w) => w.id), hidden: [] };
  const [layout, setLayout] = useState<Layout>(defaults);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as Layout | null;
      if (saved) {
        const known = new Set(widgets.map((w) => w.id));
        const order = [...saved.order.filter((id) => known.has(id)), ...widgets.map((w) => w.id).filter((id) => !saved.order.includes(id))];
        setLayout({ order, hidden: saved.hidden.filter((id) => known.has(id)) });
      }
    } catch {
      /* ignore corrupt layout */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const persist = (next: Layout) => {
    setLayout(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = layout.order.indexOf(String(e.active.id));
    const to = layout.order.indexOf(String(e.over.id));
    persist({ ...layout, order: arrayMove(layout.order, from, to) });
  };

  const byId = new Map(widgets.map((w) => [w.id, w]));
  const ordered = layout.order.map((id) => byId.get(id)).filter((w): w is Widget => !!w);
  const visible = editing ? ordered : ordered.filter((w) => !layout.hidden.includes(w.id));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end gap-2">
        {editing ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => persist(defaults)}>
            <RotateCcw /> Reset layout
          </Button>
        ) : null}
        <Button type="button" variant={editing ? "default" : "outline"} size="sm" onClick={() => setEditing((v) => !v)} aria-pressed={editing}>
          <LayoutGrid /> {editing ? "Done" : "Customize layout"}
        </Button>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={visible.map((w) => w.id)} strategy={verticalListSortingStrategy}>
          <div className={cn("space-y-6", editing && "space-y-4")}>
            {visible.map((w, i) => (
              <Row
                key={w.id}
                index={i}
                widget={w}
                editing={editing}
                hidden={layout.hidden.includes(w.id)}
                onToggle={() =>
                  persist({ ...layout, hidden: layout.hidden.includes(w.id) ? layout.hidden.filter((h) => h !== w.id) : [...layout.hidden, w.id] })
                }
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

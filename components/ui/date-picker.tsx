"use client";

import { CalendarDays, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromIso = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : undefined;
};

interface DatePickerProps {
  id?: string;
  /** ISO date (YYYY-MM-DD) or empty string. */
  value: string;
  onChange: (value: string) => void;
  /** Earliest selectable ISO date. */
  min?: string;
  max?: string;
  placeholder?: string;
  clearable?: boolean;
  invalid?: boolean;
  className?: string;
}

/** Popover calendar that reads and writes plain ISO date strings, like <input type="date">. */
export function DatePicker({
  id,
  value,
  onChange,
  min,
  max,
  placeholder = "Pick a date",
  clearable = false,
  invalid,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = value ? fromIso(value) : undefined;
  const minDate = min ? fromIso(min) : undefined;
  const maxDate = max ? fromIso(max) : undefined;
  const today = new Date();
  const todayDisabled = (minDate && toIso(today) < toIso(minDate)) || (maxDate && toIso(today) > toIso(maxDate));

  const pick = (d: Date | undefined) => {
    onChange(d ? toIso(d) : "");
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={cn("relative", className)}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            data-invalid={invalid || undefined}
            className={cn(
              "flex h-10 w-full items-center gap-2 rounded-md border border-input bg-surface px-3 text-left text-sm transition-colors outline-none hover:border-ring/60 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-[invalid]:border-destructive data-[invalid]:ring-3 data-[invalid]:ring-destructive/20",
              clearable && value && "pr-9",
            )}
          >
            <CalendarDays className="size-4 shrink-0 text-ink-muted" />
            <span className={cn("min-w-0 flex-1 truncate", !selected && "text-muted-foreground")}>
              {selected
                ? selected.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
                : placeholder}
            </span>
          </button>
        </PopoverTrigger>
        {clearable && value ? (
          <button
            type="button"
            aria-label="Clear date"
            onClick={() => onChange("")}
            className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded text-ink-muted hover:bg-muted hover:text-ink"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>
      <PopoverContent align="start" className="w-auto gap-0 p-0">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={pick}
          defaultMonth={selected ?? minDate ?? today}
          disabled={[...(minDate ? [{ before: minDate }] : []), ...(maxDate ? [{ after: maxDate }] : [])]}
          captionLayout="dropdown"
          startMonth={new Date(today.getFullYear() - 1, 0)}
          endMonth={new Date(today.getFullYear() + 3, 11)}
          className="p-3 [--cell-size:--spacing(9)]"
          classNames={{
            today: "rounded-(--cell-radius) font-semibold text-primary ring-1 ring-primary/40 data-[selected=true]:ring-0",
          }}
        />
        <div className="flex items-center justify-between border-t border-border px-3 py-2">
          <Button type="button" variant="ghost" size="sm" disabled={!!todayDisabled} onClick={() => pick(today)}>
            Today
          </Button>
          {clearable ? (
            <Button type="button" variant="ghost" size="sm" disabled={!value} onClick={() => pick(undefined)}>
              Clear
            </Button>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}

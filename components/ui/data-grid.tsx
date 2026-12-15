"use client";

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Columns3, Download, Search } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData, TValue> {
    /** Human label for the column-visibility menu and CSV header. */
    label?: string;
    /** Value written to CSV; omit to exclude the column from exports. */
    csv?: (row: TData) => string | number | null | undefined;
    className?: string;
  }
}

interface DataGridProps<T> {
  columns: ColumnDef<T, unknown>[];
  data: T[];
  getRowId: (row: T) => string;
  searchPlaceholder?: string;
  /** Extra filters rendered beside the search box. */
  toolbar?: ReactNode;
  /** Return the text a row is searched by. */
  searchText?: (row: T) => string;
  pageSize?: number;
  enableSelection?: boolean;
  /** Rendered when rows are selected (e.g. bulk buttons). */
  bulkActions?: (rows: T[], clear: () => void) => ReactNode;
  exportFileName?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

function toCsv<T>(rows: T[], columns: ColumnDef<T, unknown>[]) {
  const cols = columns.filter((c) => c.meta?.csv);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const head = cols.map((c) => esc(c.meta?.label ?? c.id)).join(",");
  const body = rows.map((r) => cols.map((c) => esc(c.meta!.csv!(r))).join(","));
  return [head, ...body].join("\n");
}

/**
 * Client data table (TanStack): sort, search, paginate, column visibility,
 * row selection with bulk actions, CSV export. Server pages pass plain data
 * and a column-definition module that lives in a client file.
 */
export function DataGrid<T>({
  columns,
  data,
  getRowId,
  searchPlaceholder = "Search…",
  toolbar,
  searchText,
  pageSize = 10,
  enableSelection = false,
  bulkActions,
  exportFileName,
  emptyTitle = "No records found",
  emptyDescription,
  className,
}: DataGridProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [visibility, setVisibility] = useState<VisibilityState>({});
  const [selection, setSelection] = useState<RowSelectionState>({});

  const allColumns = useMemo<ColumnDef<T, unknown>[]>(() => {
    if (!enableSelection) return columns;
    const select: ColumnDef<T, unknown> = {
      id: "select",
      enableSorting: false,
      enableHiding: false,
      header: ({ table }) => (
        <Checkbox
          aria-label="Select all rows on this page"
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox aria-label="Select row" checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} />
      ),
      meta: { className: "w-10" },
    };
    return [select, ...columns];
  }, [columns, enableSelection]);

  const table = useReactTable({
    data,
    columns: allColumns,
    getRowId,
    state: { sorting, globalFilter, columnVisibility: visibility, rowSelection: selection },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setVisibility,
    onRowSelectionChange: setSelection,
    globalFilterFn: (row, _id, value) => {
      const q = String(value).trim().toLowerCase();
      if (!q) return true;
      return (searchText ? searchText(row.original) : JSON.stringify(row.original)).toLowerCase().includes(q);
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  const selectedRows = table.getSelectedRowModel().rows.map((r) => r.original);
  const filteredCount = table.getFilteredRowModel().rows.length;
  const { pageIndex, pageSize: size } = table.getState().pagination;
  const from = filteredCount === 0 ? 0 : pageIndex * size + 1;
  const to = Math.min(filteredCount, (pageIndex + 1) * size);

  const exportCsv = () => {
    const rows = table.getFilteredRowModel().rows.map((r) => r.original);
    const blob = new Blob([toCsv(rows, columns)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exportFileName ?? "export"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
          <Input
            value={globalFilter}
            onChange={(e) => {
              setGlobalFilter(e.target.value);
              table.setPageIndex(0);
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="pl-9"
          />
        </div>
        {toolbar}
        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline">
                <Columns3 /> Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Show columns</DropdownMenuLabel>
              {table
                .getAllLeafColumns()
                .filter((c) => c.getCanHide())
                .map((c) => (
                  <DropdownMenuCheckboxItem
                    key={c.id}
                    checked={c.getIsVisible()}
                    onCheckedChange={(v) => c.toggleVisibility(!!v)}
                    onSelect={(e) => e.preventDefault()}
                  >
                    {c.columnDef.meta?.label ?? c.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {exportFileName ? (
            <Button type="button" variant="outline" onClick={exportCsv} disabled={filteredCount === 0}>
              <Download /> Export CSV
            </Button>
          ) : null}
        </div>
      </div>

      {selectedRows.length > 0 && bulkActions ? (
        <div role="region" aria-label="Bulk actions" className="flex flex-wrap items-center gap-2 rounded-md border border-primary/30 bg-accent-soft px-3 py-2 text-sm">
          <span className="font-medium text-ink">{selectedRows.length} selected</span>
          {bulkActions(selectedRows, () => setSelection({}))}
          <Button type="button" variant="ghost" size="sm" className="ml-auto" onClick={() => setSelection({})}>
            Clear
          </Button>
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-lg border border-border bg-surface">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  const canSort = header.column.getCanSort();
                  return (
                    <TableHead
                      key={header.id}
                      className={cn("text-[11px] font-medium tracking-[0.08em] text-ink-muted uppercase", header.column.columnDef.meta?.className)}
                      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="-mx-1 inline-flex items-center gap-1 rounded px-1 py-0.5 uppercase hover:text-ink focus-visible:outline-2 focus-visible:outline-primary"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === "asc" ? <ArrowUp className="size-3" /> : sorted === "desc" ? <ArrowDown className="size-3" /> : <ArrowUpDown className="size-3 opacity-40" />}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={table.getVisibleLeafColumns().length} className="py-12 text-center">
                  <p className="font-medium text-ink">{emptyTitle}</p>
                  {emptyDescription ? <p className="mt-1 text-sm text-ink-muted">{emptyDescription}</p> : null}
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={cell.column.columnDef.meta?.className}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-muted">
        <p aria-live="polite">
          {filteredCount === 0 ? "0 results" : `${from}–${to} of ${filteredCount}`}
        </p>
        <div className="flex items-center gap-1">
          <Button type="button" variant="outline" size="icon" aria-label="Previous page" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
            <ChevronLeft />
          </Button>
          <span className="px-2 tabular-nums">
            Page {pageIndex + 1} of {Math.max(1, table.getPageCount())}
          </span>
          <Button type="button" variant="outline" size="icon" aria-label="Next page" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Column shape used across dashboard tables; converted to TanStack defs. */
export interface GridColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Enables sorting + CSV. Omit for action/presentation columns. */
  value?: (row: T) => string | number;
  className?: string;
  hideable?: boolean;
}

export function toColumnDefs<T>(cols: GridColumn<T>[]): ColumnDef<T, unknown>[] {
  return cols.map((c) => ({
    id: c.key,
    accessorFn: c.value ? (row: T) => c.value!(row) : undefined,
    header: c.value ? c.header : () => <span className={c.hideable === false ? "sr-only" : undefined}>{c.header}</span>,
    enableSorting: !!c.value,
    enableHiding: c.hideable !== false,
    meta: { label: c.header, csv: c.value ? (row: T) => c.value!(row) : undefined, className: c.className },
    cell: ({ row }) => c.cell(row.original),
  }));
}

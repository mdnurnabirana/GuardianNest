import type { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeleton } from "@/components/ui/loading-skeletons";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
  headClassName?: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  getRowKey: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
  loading?: boolean;
  className?: string;
}

/**
 * Shared table shell. Feature tables add search/filter/pagination
 * controls above it and compose columns — never copy-paste table markup.
 * Horizontally scrollable on small screens (contained, with border).
 */
export function DataTable<T>({
  columns,
  data,
  getRowKey,
  emptyTitle = "No records found",
  emptyDescription,
  loading = false,
  className,
}: DataTableProps<T>) {
  if (loading) {
    return <TableSkeleton cols={columns.length} className={className} />;
  }

  return (
    <div
      className={cn(
        "overflow-x-auto rounded-lg border border-border bg-surface",
        className,
      )}
    >
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead key={col.key} className={col.headClassName}>
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="py-10 text-center">
                <p className="font-medium text-ink">{emptyTitle}</p>
                {emptyDescription ? (
                  <p className="mt-1 text-sm text-ink-muted">{emptyDescription}</p>
                ) : null}
              </TableCell>
            </TableRow>
          ) : (
            data.map((row) => (
              <TableRow key={getRowKey(row)}>
                {columns.map((col) => (
                  <TableCell key={col.key} className={col.className}>
                    {col.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

"use client";

import { CustomerActions } from "@/components/dashboard/admin/user-actions";
import { Badge } from "@/components/ui/badge";
import { DataGrid, toColumnDefs, type GridColumn } from "@/components/ui/data-grid";
import { StatusPill } from "@/components/ui/status-pill";
import type { AdminUserRow } from "@/lib/admin/data";
import { formatDate, formatPrice } from "@/lib/utils";

const columns: GridColumn<AdminUserRow>[] = [
  {
    key: "customer",
    header: "Customer",
    value: (u) => u.name,
    cell: (u) => (
      <div>
        <p className="font-medium text-ink">{u.name}</p>
        <p className="text-xs text-ink-muted">{u.email}</p>
      </div>
    ),
  },
  { key: "contact", header: "Contact", value: (u) => u.contact ?? "", cell: (u) => u.contact ?? "—" },
  { key: "role", header: "Role", value: (u) => u.role, cell: (u) => <Badge variant="secondary">{u.role}</Badge> },
  { key: "bookings", header: "Bookings", value: (u) => u.bookingsCount, className: "tabular-nums", cell: (u) => u.bookingsCount },
  { key: "spent", header: "Total spent", value: (u) => u.totalSpent, className: "tabular-nums", cell: (u) => formatPrice(u.totalSpent) },
  {
    key: "status",
    header: "Status",
    value: (u) => (u.isActive === false ? "Inactive" : "Active"),
    cell: (u) => <StatusPill status={u.isActive === false ? "Cancelled" : "Active"} label={u.isActive === false ? "Inactive" : "Active"} />,
  },
  { key: "joined", header: "Joined", value: (u) => u.createdAt ?? "", cell: (u) => (u.createdAt ? formatDate(u.createdAt) : "—") },
  {
    key: "actions",
    header: "Actions",
    hideable: false,
    className: "w-12",
    cell: (u) => (
      <CustomerActions userId={u._id} name={u.name} email={u.email} role={u.role} isActive={u.isActive ?? true} />
    ),
  },
];
const defs = toColumnDefs(columns);

export function CustomersTable({ customers }: { customers: AdminUserRow[] }) {
  return (
    <DataGrid
      columns={defs}
      data={customers}
      getRowId={(u) => u._id}
      searchText={(u) => [u.name, u.email, u.contact].join(" ")}
      searchPlaceholder="Search name, email, phone…"
      exportFileName="customers"
      emptyTitle="No customers match"
    />
  );
}

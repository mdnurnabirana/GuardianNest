import { Users } from "lucide-react";
import { CustomerActions } from "@/components/dashboard/admin/user-actions";
import { listAdminUsers, type AdminUserRow } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { formatDate, formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";

export default async function AdminCustomersPage() {
  await requireAdminPage("/dashboard/admin/customers");
  const customers = await listAdminUsers("customer");

  const columns: DataTableColumn<AdminUserRow>[] = [
    {
      key: "customer",
      header: "Customer",
      cell: (u) => (
        <div>
          <p className="font-medium text-ink">{u.name}</p>
          <p className="text-xs text-ink-muted">{u.email}</p>
        </div>
      ),
    },
    { key: "contact", header: "Contact", cell: (u) => u.contact ?? "—" },
    {
      key: "role",
      header: "Role",
      cell: (u) => <Badge variant="secondary">{u.role}</Badge>,
    },
    { key: "bookings", header: "Bookings", className: "tabular-nums", cell: (u) => u.bookingsCount },
    {
      key: "spent",
      header: "Total spent",
      className: "tabular-nums",
      cell: (u) => formatPrice(u.totalSpent),
    },
    {
      key: "status",
      header: "Status",
      cell: (u) => (
        <StatusPill
          status={u.isActive ? "Confirmed" : "Cancelled"}
          label={u.isActive ? "Active" : "Inactive"}
        />
      ),
    },
    {
      key: "joined",
      header: "Joined",
      cell: (u) => (u.createdAt ? formatDate(u.createdAt) : "—"),
    },
    {
      key: "actions",
      header: "Actions",
      cell: (u) => (
        <CustomerActions
          userId={u._id}
          name={u.name}
          email={u.email}
          role={u.role}
          isActive={u.isActive ?? true}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Customers"
        description="Family accounts on GuardianNest. Deactivated customers cannot log in or book until reactivated."
      />
      {customers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers yet"
          description="Customers will appear here as soon as families register."
        />
      ) : (
        <DataTable
          columns={columns}
          data={customers}
          getRowKey={(u) => u._id}
          emptyTitle="No customers yet"
        />
      )}
    </div>
  );
}

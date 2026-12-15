import { Users } from "lucide-react";
import { CustomersTable } from "@/components/dashboard/admin/customers-table";
import { listAdminUsers } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

export default async function AdminCustomersPage() {
  await requireAdminPage("/dashboard/admin/customers");
  const customers = await listAdminUsers("customer");

  return (
    <div className="space-y-6">
      <PageHeader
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
        <CustomersTable customers={customers} />
      )}
    </div>
  );
}

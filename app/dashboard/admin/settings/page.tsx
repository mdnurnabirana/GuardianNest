import { SettingsForm } from "@/components/dashboard/admin/settings-form";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { PageHeader } from "@/components/ui/page-header";

export default async function AdminSettingsPage() {
  await requireAdminPage("/dashboard/admin/settings");
  const settings = await getAdminSettings();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Settings"
        description="Platform defaults families and support rely on. Changes apply immediately."
      />
      <div className="rounded-lg border border-border bg-surface p-6">
        <SettingsForm settings={settings} />
      </div>
    </div>
  );
}

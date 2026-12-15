import { AppearanceForm } from "@/components/dashboard/admin/appearance-form";
import { SettingsForm } from "@/components/dashboard/admin/settings-form";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getAdminSettings } from "@/lib/admin/data";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { getTheme } from "@/lib/theme-server";

export default async function AdminSettingsPage() {
  await requireAdminPage("/dashboard/admin/settings");
  const [settings, theme] = await Promise.all([getAdminSettings(), getTheme()]);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        title="Settings"
        description="Platform defaults and the look of the site. Changes apply immediately."
      />
      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="rounded-lg border border-border bg-surface p-6">
          <SettingsForm settings={settings} />
        </TabsContent>
        <TabsContent value="appearance" className="rounded-lg border border-border bg-surface p-6">
          <AppearanceForm theme={theme} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

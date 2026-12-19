import { LogoUploader } from "@/components/dashboard/admin/logo-uploader";
import { AppearanceForm } from "@/components/dashboard/admin/appearance-form";
import { SettingsForm } from "@/components/dashboard/admin/settings-form";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getAdminSettings } from "@/lib/admin/data";
import { getBranding } from "@/lib/branding";
import { requireAdminPage } from "@/lib/admin/page-guard";
import { getTheme } from "@/lib/theme-server";

export default async function AdminSettingsPage() {
  await requireAdminPage("/dashboard/admin/settings");
  const [settings, theme, branding] = await Promise.all([getAdminSettings(), getTheme(), getBranding()]);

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
          <TabsTrigger value="logo">Logo</TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="rounded-lg border border-border bg-surface p-6">
          <SettingsForm settings={settings} />
        </TabsContent>
        <TabsContent value="appearance" className="rounded-lg border border-border bg-surface p-6">
          <AppearanceForm theme={theme} />
        </TabsContent>
        <TabsContent value="logo" className="rounded-lg border border-border bg-surface p-6">
          <LogoUploader light={branding.light} dark={branding.dark} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

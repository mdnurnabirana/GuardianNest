import { ChangePasswordForm } from "@/components/dashboard/customer/change-password-form";
import { CaregiverSettingsForm } from "@/components/dashboard/caregiver/settings-form";
import { getCaregiverProfile, getCaregiverUser } from "@/lib/caregiver/data";
import { requireCaregiverPage } from "@/lib/caregiver/page-guard";
import { DEFAULT_SETTINGS } from "@/lib/validations/admin";
import { PageHeader } from "@/components/ui/page-header";

export default async function CaregiverSettingsPage() {
  const session = await requireCaregiverPage("/dashboard/caregiver/settings");
  const [profile, user] = await Promise.all([
    getCaregiverProfile(session.user.id),
    getCaregiverUser(session.user.id),
  ]);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-10">
      <PageHeader
        eyebrow="Caregiver workspace"
        title="Settings"
        description="Availability, services, payouts, notifications, and account security."
      />

      <section aria-label="Availability and payouts" className="rounded-lg border border-border bg-surface p-6">
        <h2 className="font-serif text-xl font-semibold text-ink">Availability &amp; payouts</h2>
        <div className="mt-5">
          <CaregiverSettingsForm
            initial={{
              isActive: profile?.isActive ?? true,
              services: (profile?.services ?? []) as Array<"child" | "elderly" | "sick">,
              payoutMethod: profile?.payoutMethod ?? "",
              payoutDetails: profile?.payoutDetails ?? "",
              notificationPrefs: {
                emailBookings: user?.notificationPrefs?.emailBookings ?? true,
                emailPromotions: user?.notificationPrefs?.emailPromotions ?? false,
              },
            }}
          />
        </div>
        <p className="mt-4 text-xs text-ink-muted">
          Platform defaults: {DEFAULT_SETTINGS.platformName} ·{" "}
          {DEFAULT_SETTINGS.supportEmail} · {DEFAULT_SETTINGS.supportPhone}
        </p>
      </section>

      <section aria-label="Account security" className="rounded-lg border border-border bg-surface p-6">
        <h2 className="font-serif text-xl font-semibold text-ink">Account security</h2>
        <div className="mt-5 max-w-md">
          <ChangePasswordForm />
        </div>
      </section>
    </div>
  );
}

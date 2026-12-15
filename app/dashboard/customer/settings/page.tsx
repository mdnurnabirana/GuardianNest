import { ChangePasswordForm } from "@/components/dashboard/customer/change-password-form";
import { ProfileForm } from "@/components/dashboard/customer/profile-form";
import { getCustomerProfile } from "@/lib/customer/data";
import { requireCustomerPage } from "@/lib/customer/page-guard";
import { PageHeader } from "@/components/ui/page-header";

export default async function CustomerSettingsPage() {
  const session = await requireCustomerPage("/dashboard/customer/settings");
  const profile = await getCustomerProfile(session.user.id);

  if (!profile) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="My care" title="Profile & Settings" />
        <p className="text-ink-muted">We could not load your profile. Please sign in again.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-10">
      <PageHeader
        eyebrow="My care"
        title="Profile & Settings"
        description="Your contact details, photo, email preferences, and password."
      />

      <section aria-label="Profile" className="rounded-lg border border-border bg-surface p-6">
        <h2 className="font-serif text-xl font-semibold text-ink">Profile</h2>
        <div className="mt-5">
          <ProfileForm user={profile} />
        </div>
      </section>

      <section aria-label="Change password" className="rounded-lg border border-border bg-surface p-6">
        <h2 className="font-serif text-xl font-semibold text-ink">Change password</h2>
        <div className="mt-5 max-w-md">
          <ChangePasswordForm />
        </div>
      </section>
    </div>
  );
}

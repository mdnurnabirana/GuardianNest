import { BadgeCheck, Clock3, Eye } from "lucide-react";
import Link from "next/link";
import { CaregiverProfileForm } from "@/components/dashboard/caregiver/profile-form";
import { getCaregiverProfile, getCaregiverUser } from "@/lib/caregiver/data";
import { requireCaregiverPage } from "@/lib/caregiver/page-guard";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export default async function CaregiverProfileSettingsPage() {
  const session = await requireCaregiverPage("/dashboard/caregiver/profile");
  const [profile, user] = await Promise.all([
    getCaregiverProfile(session.user.id),
    getCaregiverUser(session.user.id),
  ]);

  const verified = profile?.verified ?? false;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Caregiver workspace"
        title="My Profile"
        description="This is the public profile families see when choosing a caregiver."
        actions={
          <Button asChild variant="outline" className="min-h-11">
            <Link href={`/caregivers/${session.user.id}`}>
              <Eye /> View public profile
            </Link>
          </Button>
        }
      />

      <div
        role="status"
        className={
          verified
            ? "flex items-start gap-3 rounded-lg border border-success-soft bg-success-soft/50 p-4"
            : "flex items-start gap-3 rounded-lg border border-warning-soft bg-warning-soft/50 p-4"
        }
      >
        {verified ? (
          <BadgeCheck className="mt-0.5 size-5 shrink-0 text-success" />
        ) : (
          <Clock3 className="mt-0.5 size-5 shrink-0 text-warning" />
        )}
        <div className="text-sm">
          <p className="font-semibold text-ink">
            {verified ? "Profile verified" : "Verification pending"}
          </p>
          <p className="mt-0.5 text-ink-muted">
            {verified
              ? "GuardianNest has verified your caregiver profile. Families see this badge."
              : "Complete your profile below — GuardianNest support verifies profiles before they are highlighted to families. Your profile is never marked verified automatically."}
          </p>
        </div>
      </div>

      <section aria-label="Public profile editor" className="rounded-lg border border-border bg-surface p-6">
        <CaregiverProfileForm
          profile={profile}
          userName={user?.name ?? session.user.name ?? "Caregiver"}
          userImage={user?.profileImage ?? session.user.image ?? null}
        />
      </section>
    </div>
  );
}

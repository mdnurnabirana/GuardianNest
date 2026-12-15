import { HeartHandshake } from "lucide-react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { normalizeRole, roleHomePath } from "@/lib/roles";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function DashboardCaregiverPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/dashboard/caregiver");
  const role = normalizeRole(session.user.role);
  if (role !== "caregiver" && role !== "admin") {
    redirect(roleHomePath(role));
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Caregiver workspace"
        title="Your caregiver home base"
        description="Booking requests, your schedule, and earnings are coming here next."
      />
      <EmptyState
        className="mt-10"
        icon={HeartHandshake}
        title="Workspace launching soon"
        description="Until then, bookings you are matched to will appear in My Bookings, and families can reach you through support."
        action={
          <Button asChild className="min-h-11">
            <Link href="/my-bookings">View bookings</Link>
          </Button>
        }
      />
    </div>
  );
}

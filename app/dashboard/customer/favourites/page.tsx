import { Heart } from "lucide-react";
import Link from "next/link";
import { CaregiverCard } from "@/components/home/featured-caregivers";
import { FavouriteButton } from "@/components/dashboard/customer/favourite-button";
import { getFavouriteCaregivers } from "@/lib/customer/data";
import { requireCustomerPage } from "@/lib/customer/page-guard";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

export default async function CustomerFavouritesPage() {
  const session = await requireCustomerPage("/dashboard/customer/favourites");
  const favourites = await getFavouriteCaregivers(session.user.id);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My care"
        title="Favourite caregivers"
        description="Caregivers you have saved for quick rebooking. Tap the heart to remove one."
      />

      {favourites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favourites yet"
          description="Browse caregivers and tap Save on a profile to keep them here."
          action={
            <Button asChild className="min-h-11">
              <Link href="/caregivers">Browse caregivers</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {favourites.map((caregiver) => (
            <div key={caregiver.id} className="space-y-3">
              <CaregiverCard caregiver={caregiver} />
              <FavouriteButton
                caregiverId={caregiver.id}
                caregiverName={caregiver.name}
                initialFavourite
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

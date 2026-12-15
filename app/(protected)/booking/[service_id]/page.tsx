import { getAdminSettings } from "@/lib/admin/data";
import { getPublicCaregiver } from "@/lib/caregivers/public";
import divisionsData from "@/data/divisions.json";
import locationsData from "@/data/locations.json";
import servicesData from "@/data/services.json";
import BookingPageClient from "./BookingPageClient";

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ service_id: string }>;
  searchParams: Promise<{ caregiverId?: string }>;
}) {
  const { service_id } = await params;
  const { caregiverId } = await searchParams;
  const service = servicesData.find((s) => s.service_id === service_id);

  if (!service) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-serif text-3xl font-semibold text-ink">Service not found</h1>
        <p className="mt-3 text-ink-muted">
          This service is not available. Please browse our services instead.
        </p>
      </div>
    );
  }

  const [settings, caregiver] = await Promise.all([
    getAdminSettings(),
    caregiverId ? getPublicCaregiver(caregiverId) : Promise.resolve(null),
  ]);

  return (
    <BookingPageClient
      service={service}
      divisionsData={divisionsData as string[]}
      locationsData={locationsData}
      caregiverId={caregiver ? caregiver.id : undefined}
      caregiverName={caregiver?.name}
      bookingFeePercent={settings.bookingFeePercent}
      bookingsEnabled={settings.bookingsEnabled}
    />
  );
}

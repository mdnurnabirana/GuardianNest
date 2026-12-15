import { getAdminSettings } from "@/lib/admin/data";
import { NextResponse } from "next/server";

/** Public-safe settings subset for the booking flow (no secrets). */
export async function GET() {
  const settings = await getAdminSettings();
  return NextResponse.json({
    success: true,
    settings: {
      platformName: settings.platformName,
      supportEmail: settings.supportEmail,
      supportPhone: settings.supportPhone,
      bookingFeePercent: settings.bookingFeePercent,
      bookingsEnabled: settings.bookingsEnabled,
    },
  });
}

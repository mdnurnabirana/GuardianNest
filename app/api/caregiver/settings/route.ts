import connectDB from "@/lib/mongodb";
import { apiError, requireRole } from "@/lib/auth-guard";
import { caregiverSettingsSchema } from "@/lib/validations/caregiver";
import CaregiverProfile from "@/models/CaregiverProfile";
import User from "@/models/User";
import { NextResponse, type NextRequest } from "next/server";

export async function PUT(req: NextRequest) {
  const { session, response } = await requireRole(["caregiver"]);
  if (response) return response;

  const parsed = caregiverSettingsSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }
  const { isActive, services, payoutMethod, payoutDetails, notificationPrefs } =
    parsed.data;

  try {
    await connectDB();

    const profile = await CaregiverProfile.findOneAndUpdate(
      { userId: session.user.id },
      {
        $set: {
          userId: session.user.id,
          isActive,
          services,
          payoutMethod,
          payoutDetails,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    const user = await User.findByIdAndUpdate(
      session.user.id,
      { $set: { notificationPrefs } },
      { new: true },
    ).select("-password");

    return NextResponse.json({ success: true, profile, user });
  } catch (error) {
    console.error("Caregiver settings error:", error);
    return apiError("Failed to save settings", 500);
  }
}

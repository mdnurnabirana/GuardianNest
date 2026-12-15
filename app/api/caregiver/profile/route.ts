import connectDB from "@/lib/mongodb";
import { apiError, requireRole } from "@/lib/auth-guard";
import { caregiverProfileSchema } from "@/lib/validations/caregiver";
import CaregiverProfile from "@/models/CaregiverProfile";
import { NextResponse, type NextRequest } from "next/server";

export async function GET() {
  const { session, response } = await requireRole(["caregiver"]);
  if (response) return response;
  try {
    await connectDB();
    const profile = await CaregiverProfile.findOne({ userId: session.user.id })
      .populate("userId", "name email contact profileImage isActive")
      .lean();
    return NextResponse.json({ success: true, profile: profile ?? null });
  } catch (error) {
    console.error("Get caregiver profile error:", error);
    return apiError("Failed to fetch profile", 500);
  }
}

export async function PUT(req: NextRequest) {
  const { session, response } = await requireRole(["caregiver"]);
  if (response) return response;

  const parsed = caregiverProfileSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  try {
    await connectDB();
    const profile = await CaregiverProfile.findOneAndUpdate(
      { userId: session.user.id },
      { $set: { userId: session.user.id, ...parsed.data } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return NextResponse.json({ success: true, profile });
  } catch (error) {
    console.error("Update caregiver profile error:", error);
    return apiError("Failed to save profile", 500);
  }
}

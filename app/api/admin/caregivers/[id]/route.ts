import connectDB from "@/lib/mongodb";
import { apiError, requireRole } from "@/lib/auth-guard";
import { caregiverPatchSchema } from "@/lib/validations/admin";
import CaregiverProfile from "@/models/CaregiverProfile";
import { NextResponse, type NextRequest } from "next/server";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requireRole(["admin"]);
  if (response) return response;
  const { id } = await params;

  const parsed = caregiverPatchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  try {
    await connectDB();
    const profile = await CaregiverProfile.findById(id);
    if (!profile) return apiError("Caregiver profile not found", 404);

    if (parsed.data.verified !== undefined) profile.verified = parsed.data.verified;
    if (parsed.data.isActive !== undefined) profile.isActive = parsed.data.isActive;
    await profile.save();

    return NextResponse.json({ success: true, caregiver: profile });
  } catch (error) {
    console.error("Admin caregiver patch error:", error);
    return apiError("Failed to update caregiver", 500);
  }
}

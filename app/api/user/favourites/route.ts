import { NextResponse, type NextRequest } from "next/server";
import { apiError, requireSession } from "@/lib/auth-guard";
import { featuredCaregivers } from "@/lib/constants/caregivers";
import connectDB from "@/lib/mongodb";
import { favouriteToggleSchema } from "@/lib/validations/customer";
import User from "@/models/User";

async function sessionUserId(): Promise<string | NextResponse> {
  const session = await requireSession();
  return session ? session.user.id : apiError("Unauthorized", 401);
}

export async function GET() {
  const userId = await sessionUserId();
  if (userId instanceof NextResponse) return userId;
  await connectDB();
  const user = await User.findById(userId).select("favouriteCaregiverIds").lean();
  return NextResponse.json({
    success: true,
    favouriteIds: user?.favouriteCaregiverIds ?? [],
  });
}

export async function POST(req: NextRequest) {
  const userId = await sessionUserId();
  if (userId instanceof NextResponse) return userId;

  const parsed = favouriteToggleSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }
  const { caregiverId, favourite } = parsed.data;

  await connectDB();
  const isConstant = featuredCaregivers.some((c) => c.id === caregiverId);
  if (!isConstant) {
    // Real caregiver accounts (ObjectId) with an active profile are allowed.
    const { default: CaregiverProfile } = await import(
      "@/models/CaregiverProfile"
    );
    const profile = await CaregiverProfile.findOne({
      userId: caregiverId,
      isActive: true,
    });
    if (!profile) {
      return apiError("Caregiver not found", 404);
    }
  }

  try {
    await connectDB();
    const update = favourite
      ? { $addToSet: { favouriteCaregiverIds: caregiverId } }
      : { $pull: { favouriteCaregiverIds: caregiverId } };
    const user = await User.findByIdAndUpdate(userId, update, { new: true })
      .select("favouriteCaregiverIds")
      .lean();
    return NextResponse.json({
      success: true,
      favouriteIds: user?.favouriteCaregiverIds ?? [],
    });
  } catch (error) {
    console.error("Favourites error:", error);
    return apiError("Failed to update favourites", 500);
  }
}

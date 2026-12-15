import connectDB from "@/lib/mongodb";
import { apiError, requireSession } from "@/lib/auth-guard";
import { changePasswordSchema } from "@/lib/validations/customer";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const session = await requireSession();
  if (!session) return apiError("Unauthorized", 401);

  const parsed = changePasswordSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }
  const { currentPassword, newPassword } = parsed.data;

  try {
    await connectDB();
    const user = await User.findById(session.user.id).select("+password");
    if (!user) return apiError("User not found", 404);

    const valid = await bcrypt.compare(
      currentPassword,
      user.password as string,
    );
    if (!valid) return apiError("Current password is incorrect", 400);

    user.password = await bcrypt.hash(newPassword, 10);
    user.resetTokenHash = null;
    user.resetTokenExpires = null;
    await user.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Change password error:", error);
    return apiError("Failed to change password", 500);
  }
}

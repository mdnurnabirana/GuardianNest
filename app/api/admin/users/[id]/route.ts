import connectDB from "@/lib/mongodb";
import { apiError, requireRole } from "@/lib/auth-guard";
import { userPatchSchema } from "@/lib/validations/admin";
import User from "@/models/User";
import { NextResponse, type NextRequest } from "next/server";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, response } = await requireRole(["admin"]);
  if (response) return response;
  const { id } = await params;

  const parsed = userPatchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }
  const { isActive, role } = parsed.data;

  // Never deactivate/demote yourself (lockout protection)
  if (
    session.user.id === id &&
    (isActive === false || (role && role !== "admin"))
  ) {
    return apiError("You cannot deactivate or demote your own admin account", 400);
  }

  try {
    await connectDB();
    const user = await User.findById(id);
    if (!user) return apiError("User not found", 404);

    // Keep at least one active admin
    if (user.role === "admin" && (isActive === false || (role && role !== "admin"))) {
      const otherAdmins = await User.countDocuments({
        _id: { $ne: id },
        role: "admin",
        isActive: { $ne: false },
      });
      if (otherAdmins === 0) {
        return apiError("GuardianNest needs at least one active admin", 400);
      }
    }

    if (isActive !== undefined) user.isActive = isActive;
    if (role !== undefined) user.role = role;
    await user.save();

    const { password: _password, ...safeUser } = user.toObject();
    return NextResponse.json({ success: true, user: safeUser });
  } catch (error) {
    console.error("Admin user patch error:", error);
    return apiError("Failed to update user", 500);
  }
}

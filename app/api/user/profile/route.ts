/**
 * User Profile API
 *
 * GET /api/user/profile - Get current user profile
 * PUT /api/user/profile - Update name/contact/avatar/notification prefs
 */

import { auth } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import { profileUpdateSchema } from "@/lib/validations/customer";
import User, { type IUser } from "@/models/User";
import { NextResponse, type NextRequest } from "next/server";

export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const user = await User.findById(session.user.id).select("-password");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error("Get profile error:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 },
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = profileUpdateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }
    const { profileImage, name, contact, notificationPrefs } = parsed.data;

    await connectDB();

    const updateData: Partial<IUser> = {};
    if (profileImage !== undefined) updateData.profileImage = profileImage;
    if (name) updateData.name = name;
    if (contact) updateData.contact = contact;
    if (notificationPrefs) {
      updateData.notificationPrefs = {
        emailBookings: notificationPrefs.emailBookings ?? true,
        emailPromotions: notificationPrefs.emailPromotions ?? false,
      };
    }

    const user = await User.findByIdAndUpdate(session.user.id, updateData, {
      new: true,
    }).select("-password");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 },
    );
  }
}

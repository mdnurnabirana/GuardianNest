/**
 * Admin Booking Management API
 *
 * PUT /api/admin/bookings/[id] - Update booking status and/or
 * assigned caregiver (admin only)
 */

import { apiError, requireRole } from "@/lib/auth-guard";
import connectDB from "@/lib/mongodb";
import { bookingUpdateSchema } from "@/lib/validations/admin";
import { canTransition } from "@/lib/booking-transitions";
import Booking from "@/models/Booking";
import User from "@/models/User";
import { NextResponse, type NextRequest } from "next/server";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requireRole(["admin"]);
  if (response) return response;
  const { id } = await params;

  const parsed = bookingUpdateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }
  const { status, caregiverId } = parsed.data;
  if (status === undefined && caregiverId === undefined) {
    return apiError("Nothing to update", 400);
  }

  try {
    await connectDB();

    if (caregiverId) {
      const caregiver = await User.findById(caregiverId);
      if (!caregiver || caregiver.role !== "caregiver") {
        return apiError("Caregiver not found", 400);
      }
    }

    if (status !== undefined) {
      const current = await Booking.findById(id).select("status");
      if (!current) return apiError("Booking not found", 404);
      if (!canTransition(current.status, status)) {
        return apiError(`Cannot move a ${current.status} booking to ${status}`, 409);
      }
    }

    const update: Record<string, unknown> = {};
    if (status !== undefined) update.status = status;
    if (caregiverId !== undefined) update.caregiverId = caregiverId;

    const booking = await Booking.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true },
    )
      .populate("userId", "name email contact")
      .populate("caregiverId", "name email");

    if (!booking) {
      return apiError("Booking not found", 404);
    }

    return NextResponse.json({ success: true, booking });
  } catch (error) {
    console.error("Admin update booking error:", error);
    return apiError("Failed to update booking", 500);
  }
}

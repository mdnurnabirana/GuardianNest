/**
 * POST /api/admin/bookings/confirm-pending
 * Moves every Pending booking to Confirmed (a legal transition). Admin only.
 */
import { apiError, requireRole } from "@/lib/auth-guard";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import { NextResponse } from "next/server";

export async function POST() {
  const { response } = await requireRole(["admin"]);
  if (response) return response;
  try {
    await connectDB();
    const result = await Booking.updateMany({ status: "Pending" }, { $set: { status: "Confirmed" } });
    return NextResponse.json({ success: true, count: result.modifiedCount });
  } catch (error) {
    console.error("Confirm pending error:", error);
    return apiError("Failed to confirm bookings", 500);
  }
}

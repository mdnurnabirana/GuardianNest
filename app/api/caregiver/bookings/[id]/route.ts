import connectDB from "@/lib/mongodb";
import { apiError, requireRole } from "@/lib/auth-guard";
import { caregiverBookingActionSchema } from "@/lib/validations/caregiver";
import Booking from "@/models/Booking";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Caregiver actions on bookings assigned to them:
 * accept (Pending→Confirmed), decline (Pending→Cancelled + note),
 * complete (Confirmed→Completed).
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { session, response } = await requireRole(["caregiver"]);
  if (response) return response;
  const { id } = await params;

  const parsed = caregiverBookingActionSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }
  const { action, note } = parsed.data;

  try {
    await connectDB();
    const booking = await Booking.findById(id);
    if (!booking) return apiError("Booking not found", 404);
    if (String(booking.caregiverId ?? "") !== session.user.id) {
      return apiError("This booking is not assigned to you", 403);
    }

    if (action === "accept") {
      if (booking.status !== "Pending") {
        return apiError("Only pending requests can be accepted", 400);
      }
      booking.status = "Confirmed";
    } else if (action === "decline") {
      if (booking.status !== "Pending") {
        return apiError("Only pending requests can be declined", 400);
      }
      booking.status = "Cancelled";
      booking.cancelReason = note ?? null;
    } else {
      if (booking.status !== "Confirmed") {
        return apiError("Only confirmed bookings can be marked completed", 400);
      }
      booking.status = "Completed";
    }

    await booking.save();
    return NextResponse.json({ success: true, booking });
  } catch (error) {
    console.error("Caregiver booking action error:", error);
    return apiError("Failed to update booking", 500);
  }
}

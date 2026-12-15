/**
 * GET /api/bookings/[id]
 * PUT /api/bookings/[id] - Customer actions: cancel (with reason) or
 *   reschedule to a new date. Other transitions stay admin/system actions.
 */

import { auth } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import { customerBookingUpdateSchema } from "@/lib/validations/customer";
import {
  isPastScheduledDate,
  parseScheduledDate,
} from "@/lib/validations/booking";
import Booking from "@/models/Booking";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const booking = await Booking.findById(id).populate(
      "caregiverId",
      "name email",
    );

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (
      String(booking.userId) !== session.user.id &&
      session.user.role !== "admin"
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    return NextResponse.json({ success: true, booking });
  } catch (error) {
    console.error("Get booking error:", error);
    return NextResponse.json(
      { error: "Failed to fetch booking" },
      { status: 500 },
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = customerBookingUpdateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    await connectDB();
    const booking = await Booking.findById(id);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }
    if (String(booking.userId) !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    if (!["Pending", "Confirmed"].includes(booking.status)) {
      return NextResponse.json(
        { error: "This booking can no longer be changed" },
        { status: 400 },
      );
    }

    if (parsed.data.action === "cancel") {
      booking.status = "Cancelled";
      booking.cancelReason = parsed.data.reason ?? null;
    } else {
      const { scheduledDate } = parsed.data;
      if (isPastScheduledDate(scheduledDate)) {
        return NextResponse.json(
          { error: "Please choose a date that is today or in the future" },
          { status: 400 },
        );
      }
      const nextDate = parseScheduledDate(scheduledDate);
      if (!nextDate) {
        return NextResponse.json({ error: "Invalid date" }, { status: 400 });
      }

      // Caregiver conflict on the new date
      if (booking.caregiverId) {
        const dayStart = new Date(nextDate);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(nextDate);
        dayEnd.setHours(23, 59, 59, 999);
        const conflict = await Booking.findOne({
          _id: { $ne: booking._id },
          caregiverId: booking.caregiverId,
          scheduledDate: { $gte: dayStart, $lte: dayEnd },
          status: { $in: ["Pending", "Confirmed"] },
        });
        if (conflict) {
          return NextResponse.json(
            {
              error:
                "Your caregiver already has a booking that day. Please pick another date.",
            },
            { status: 409 },
          );
        }
      }

      booking.scheduledDate = nextDate;
      booking.cancelReason = null;
    }

    await booking.save();
    return NextResponse.json({ success: true, booking });
  } catch (error) {
    console.error("Update booking error:", error);
    return NextResponse.json(
      { error: "Failed to update booking" },
      { status: 500 },
    );
  }
}

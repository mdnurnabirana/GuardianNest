/**
 * Bookings API Route
 *
 * POST /api/bookings - Create a new booking (price always recomputed server-side)
 * GET /api/bookings - Get current user's bookings
 */

import { areBookingsEnabled, getAdminSettings } from "@/lib/admin/data";
import { auth } from "@/lib/auth";
import { sendBookingConfirmationEmail } from "@/lib/email";
import connectDB from "@/lib/mongodb";
import {
  bookingCreateSchema,
  calculateBookingTotal,
  isPastScheduledDate,
  parseScheduledDate,
} from "@/lib/validations/booking";
import Booking from "@/models/Booking";
import CaregiverProfile from "@/models/CaregiverProfile";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (!(await areBookingsEnabled())) {
      return NextResponse.json(
        { error: "Bookings are temporarily paused. Please contact support." },
        { status: 503 },
      );
    }

    const parsed = bookingCreateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid booking details" },
        { status: 400 },
      );
    }
    const { serviceId, caregiverId, duration, scheduledDate, location, careNotes } =
      parsed.data;

    if (scheduledDate && isPastScheduledDate(scheduledDate)) {
      return NextResponse.json(
        { error: "Please choose a date that is today or in the future" },
        { status: 400 },
      );
    }
    const scheduled = scheduledDate ? parseScheduledDate(scheduledDate) : null;

    await connectDB();

    const servicesData = (await import("@/data/services.json")).default;
    const service = servicesData.find((s) => s.service_id === serviceId);
    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    // Server-side pricing: catalogue rate + platform fee (client total ignored)
    const settings = await getAdminSettings();
    const { subtotal, fee, total } = calculateBookingTotal(
      service,
      duration,
      settings.bookingFeePercent,
    );

    // Direct caregiver booking validation
    if (caregiverId) {
      const profile = await CaregiverProfile.findOne({ userId: caregiverId });
      if (!profile || !profile.isActive) {
        return NextResponse.json(
          { error: "This caregiver is not accepting bookings right now" },
          { status: 400 },
        );
      }
      if (scheduled) {
        const dayStart = new Date(scheduled);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(scheduled);
        dayEnd.setHours(23, 59, 59, 999);
        const conflict = await Booking.findOne({
          caregiverId,
          scheduledDate: { $gte: dayStart, $lte: dayEnd },
          status: { $in: ["Pending", "Confirmed"] },
        });
        if (conflict) {
          return NextResponse.json(
            {
              error:
                "This caregiver already has a booking that day. Please pick another date.",
            },
            { status: 409 },
          );
        }
      }
    }

    // Duplicate check: same customer + service on the same day
    const dayForDuplicate = scheduled ?? new Date();
    const dupStart = new Date(dayForDuplicate);
    dupStart.setHours(0, 0, 0, 0);
    const dupEnd = new Date(dayForDuplicate);
    dupEnd.setHours(23, 59, 59, 999);

    const existingBooking = scheduled
      ? await Booking.findOne({
          userId: session.user.id,
          serviceId: service.service_id,
          scheduledDate: { $gte: dupStart, $lte: dupEnd },
          status: { $ne: "Cancelled" },
        })
      : await Booking.findOne({
          userId: session.user.id,
          serviceId: service.service_id,
          createdAt: { $gte: dupStart, $lte: dupEnd },
          status: { $ne: "Cancelled" },
        });

    if (existingBooking) {
      return NextResponse.json(
        {
          error:
            "You already have a booking for this service that day. Please try another day or cancel your existing booking.",
        },
        { status: 400 },
      );
    }

    const booking = await Booking.create({
      userId: session.user.id,
      caregiverId: caregiverId ?? null,
      serviceId: service.service_id,
      serviceName: service.name,
      duration,
      location,
      totalCost: total,
      scheduledDate: scheduled,
      careNotes: careNotes ?? null,
      status: "Pending",
      paymentStatus: "Unpaid",
    });

    // Confirmation email — failures never fail the booking
    try {
      const userEmail = session.user.email;
      if (userEmail) {
        await sendBookingConfirmationEmail({
          to: userEmail,
          userName: session.user.name || "Valued Customer",
          bookingDetails: {
            serviceName: booking.serviceName,
            duration: booking.duration as { value: number; unit: string },
            location: booking.location as {
              area: string;
              city: string;
              district: string;
              division: string;
              address: string;
            },
            totalCost: booking.totalCost,
            bookingId: booking._id.toString(),
            status: booking.status,
            createdAt: booking.createdAt ?? new Date(),
          },
        });
      }
    } catch (emailError) {
      console.error("Booking confirmation email failed:", emailError);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Booking created successfully",
        booking: {
          id: booking._id,
          serviceName: booking.serviceName,
          totalCost: booking.totalCost,
          subtotal,
          fee,
          status: booking.status,
          scheduledDate: booking.scheduledDate,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const err = error instanceof Error ? error : new Error("Unknown error");
    console.error("Booking creation error:", err.message);
    return NextResponse.json(
      { error: "Failed to create booking", details: err.message },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    await connectDB();

    const bookings = await Booking.find({ userId: session.user.id })
      .populate("caregiverId", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, bookings });
  } catch (error) {
    console.error("Fetch bookings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 },
    );
  }
}

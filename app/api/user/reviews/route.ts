import { NextResponse, type NextRequest } from "next/server";
import { apiError, requireSession } from "@/lib/auth-guard";
import { recomputeCaregiverRating } from "@/lib/caregiver/ratings";
import connectDB from "@/lib/mongodb";
import { reviewCreateSchema } from "@/lib/validations/customer";
import Booking from "@/models/Booking";
import Review from "@/models/Review";

export async function GET() {
  const session = await requireSession();
  if (!session) return apiError("Unauthorized", 401);
  try {
    await connectDB();
    const reviews = await Review.find({ customerId: session.user.id })
      .populate("bookingId", "serviceName")
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    console.error("My reviews error:", error);
    return apiError("Failed to fetch reviews", 500);
  }
}

export async function POST(req: NextRequest) {
  const session = await requireSession();
  if (!session) return apiError("Unauthorized", 401);

  const parsed = reviewCreateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }
  const { bookingId, rating, comment } = parsed.data;

  try {
    await connectDB();
    const booking = await Booking.findById(bookingId);
    if (!booking) return apiError("Booking not found", 404);
    if (String(booking.userId) !== session.user.id) {
      return apiError("Forbidden", 403);
    }
    if (booking.status !== "Completed") {
      return apiError("You can review a booking after it is completed", 400);
    }

    const review = await Review.create({
      bookingId: booking._id,
      customerId: session.user.id,
      caregiverId: booking.caregiverId ?? null,
      rating,
      comment,
    });

    await recomputeCaregiverRating(
      booking.caregiverId ? String(booking.caregiverId) : null,
    );

    return NextResponse.json(
      { success: true, review },
      { status: 201 },
    );
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return apiError("You have already reviewed this booking", 409);
    }
    console.error("Create review error:", error);
    return apiError("Failed to save review", 500);
  }
}

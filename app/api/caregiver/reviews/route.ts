import { NextResponse } from "next/server";
import { apiError, requireRole } from "@/lib/auth-guard";
import connectDB from "@/lib/mongodb";
import Review from "@/models/Review";

export async function GET() {
  const { session, response } = await requireRole(["caregiver"]);
  if (response) return response;
  try {
    await connectDB();
    const reviews = await Review.find({ caregiverId: session.user.id })
      .populate("customerId", "name email")
      .populate("bookingId", "serviceName")
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    console.error("Caregiver reviews error:", error);
    return apiError("Failed to fetch reviews", 500);
  }
}

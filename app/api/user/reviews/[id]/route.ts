import { NextResponse, type NextRequest } from "next/server";
import { apiError, requireSession } from "@/lib/auth-guard";
import { recomputeCaregiverRating } from "@/lib/caregiver/ratings";
import connectDB from "@/lib/mongodb";
import { reviewPatchSchema } from "@/lib/validations/customer";
import Review from "@/models/Review";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireSession();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  const parsed = reviewPatchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  try {
    await connectDB();
    const review = await Review.findOne({
      _id: id,
      customerId: session.user.id,
    });
    if (!review) return apiError("Review not found", 404);
    review.rating = parsed.data.rating;
    review.comment = parsed.data.comment;
    await review.save();
    await recomputeCaregiverRating(
      review.caregiverId ? String(review.caregiverId) : null,
    );
    return NextResponse.json({ success: true, review });
  } catch (error) {
    console.error("Review patch error:", error);
    return apiError("Failed to update review", 500);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireSession();
  if (!session) return apiError("Unauthorized", 401);
  const { id } = await params;

  try {
    await connectDB();
    const deleted = await Review.findOneAndDelete({
      _id: id,
      customerId: session.user.id,
    });
    if (!deleted) return apiError("Review not found", 404);
    await recomputeCaregiverRating(
      deleted.caregiverId ? String(deleted.caregiverId) : null,
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Review delete error:", error);
    return apiError("Failed to delete review", 500);
  }
}

import connectDB from "@/lib/mongodb";
import { apiError, requireRole } from "@/lib/auth-guard";
import { reviewPatchSchema } from "@/lib/validations/admin";
import Review from "@/models/Review";
import { NextResponse, type NextRequest } from "next/server";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requireRole(["admin"]);
  if (response) return response;
  const { id } = await params;

  const parsed = reviewPatchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  try {
    await connectDB();
    const review = await Review.findById(id);
    if (!review) return apiError("Review not found", 404);
    review.isHidden = parsed.data.isHidden;
    await review.save();
    return NextResponse.json({ success: true, review });
  } catch (error) {
    console.error("Admin review patch error:", error);
    return apiError("Failed to update review", 500);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requireRole(["admin"]);
  if (response) return response;
  const { id } = await params;

  try {
    await connectDB();
    const deleted = await Review.findByIdAndDelete(id);
    if (!deleted) return apiError("Review not found", 404);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin review delete error:", error);
    return apiError("Failed to delete review", 500);
  }
}

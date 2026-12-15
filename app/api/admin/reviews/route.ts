import { NextResponse, type NextRequest } from "next/server";
import { listAdminReviews } from "@/lib/admin/data";
import { apiError, requireRole } from "@/lib/auth-guard";

export async function GET(req: NextRequest) {
  const { response } = await requireRole(["admin"]);
  if (response) return response;
  try {
    const rating = req.nextUrl.searchParams.get("rating") ?? undefined;
    const reviews = await listAdminReviews(rating);
    return NextResponse.json({ success: true, reviews });
  } catch (error) {
    console.error("Admin reviews error:", error);
    return apiError("Failed to fetch reviews", 500);
  }
}

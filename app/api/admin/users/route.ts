import { NextResponse, type NextRequest } from "next/server";
import { listAdminUsers } from "@/lib/admin/data";
import { apiError, requireRole } from "@/lib/auth-guard";

export async function GET(req: NextRequest) {
  const { response } = await requireRole(["admin"]);
  if (response) return response;

  const role = req.nextUrl.searchParams.get("role");
  if (role !== "customer" && role !== "caregiver") {
    return apiError("Query ?role=customer|caregiver is required", 400);
  }

  try {
    const users = await listAdminUsers(role);
    return NextResponse.json({ success: true, users });
  } catch (error) {
    console.error("Admin users error:", error);
    return apiError("Failed to fetch users", 500);
  }
}

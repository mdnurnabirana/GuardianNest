import { NextResponse } from "next/server";
import { listAdminCaregivers } from "@/lib/admin/data";
import { apiError, requireRole } from "@/lib/auth-guard";

export async function GET() {
  const { response } = await requireRole(["admin"]);
  if (response) return response;
  try {
    const caregivers = await listAdminCaregivers();
    return NextResponse.json({ success: true, caregivers });
  } catch (error) {
    console.error("Admin caregivers error:", error);
    return apiError("Failed to fetch caregivers", 500);
  }
}

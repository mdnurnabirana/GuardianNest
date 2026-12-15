import { NextResponse } from "next/server";
import { getAdminStats } from "@/lib/admin/data";
import { requireRole } from "@/lib/auth-guard";

export async function GET() {
  const { session, response } = await requireRole(["admin"]);
  if (response) return response;
  void session;
  try {
    return NextResponse.json({ success: true, stats: await getAdminStats() });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch admin stats" },
      { status: 500 },
    );
  }
}

import { NextResponse, type NextRequest } from "next/server";
import { getAdminSettings, saveAdminSettings } from "@/lib/admin/data";
import { apiError, requireRole } from "@/lib/auth-guard";
import { settingsSchema } from "@/lib/validations/admin";

export async function GET() {
  const { response } = await requireRole(["admin"]);
  if (response) return response;
  try {
    return NextResponse.json({ success: true, settings: await getAdminSettings() });
  } catch (error) {
    console.error("Admin settings get error:", error);
    return apiError("Failed to fetch settings", 500);
  }
}

export async function PUT(req: NextRequest) {
  const { response } = await requireRole(["admin"]);
  if (response) return response;

  const parsed = settingsSchema.safeParse(await req.json());
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid settings", 400);
  }

  try {
    await saveAdminSettings(parsed.data);
    return NextResponse.json({ success: true, settings: parsed.data });
  } catch (error) {
    console.error("Admin settings put error:", error);
    return apiError("Failed to save settings", 500);
  }
}

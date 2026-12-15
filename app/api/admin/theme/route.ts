import { NextResponse, type NextRequest } from "next/server";
import { apiError, requireRole } from "@/lib/auth-guard";
import { themeProblems, themeSchema } from "@/lib/theme";
import { getTheme, saveTheme } from "@/lib/theme-server";

export async function GET() {
  const { response } = await requireRole(["admin"]);
  if (response) return response;
  return NextResponse.json({ success: true, theme: await getTheme() });
}

export async function PUT(req: NextRequest) {
  const { response } = await requireRole(["admin"]);
  if (response) return response;
  const parsed = themeSchema.safeParse(await req.json());
  if (!parsed.success) return apiError(parsed.error.issues[0]?.message ?? "Invalid theme", 400);
  const problems = themeProblems(parsed.data);
  if (problems.length) return apiError(problems[0], 400);
  try {
    await saveTheme(parsed.data);
    return NextResponse.json({ success: true, theme: parsed.data });
  } catch (error) {
    console.error("Theme save error:", error);
    return apiError("Failed to save theme", 500);
  }
}

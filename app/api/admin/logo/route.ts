import { NextResponse, type NextRequest } from "next/server";
import { apiError, requireRole } from "@/lib/auth-guard";
import { LOGO_MAX_BYTES, removeLogo, saveLogo, sniffImage, type LogoVariant } from "@/lib/branding";

const variantOf = (v: unknown): LogoVariant | null => (v === "light" || v === "dark" ? v : null);

export async function POST(req: NextRequest) {
  const { response } = await requireRole(["admin"]);
  if (response) return response;

  const form = await req.formData().catch(() => null);
  const variant = variantOf(form?.get("variant"));
  const file = form?.get("logo");
  if (!variant) return apiError("Unknown logo slot", 400);
  if (!(file instanceof File)) return apiError("Choose an image file", 400);
  if (file.size > LOGO_MAX_BYTES) return apiError("Logo must be 1 MB or smaller", 400);

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!sniffImage(bytes)) return apiError("Use a PNG, JPEG or WebP image", 400);

  try {
    await saveLogo(variant, bytes);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Logo save error:", error);
    return apiError("Could not save the logo", 500);
  }
}

export async function DELETE(req: NextRequest) {
  const { response } = await requireRole(["admin"]);
  if (response) return response;
  const variant = variantOf(req.nextUrl.searchParams.get("variant"));
  if (!variant) return apiError("Unknown logo slot", 400);
  try {
    await removeLogo(variant);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Logo remove error:", error);
    return apiError("Could not remove the logo", 500);
  }
}

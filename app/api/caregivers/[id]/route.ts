import { NextResponse, type NextRequest } from "next/server";
import { getPublicCaregiver } from "@/lib/caregivers/public";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const caregiver = await getPublicCaregiver(id);
  if (!caregiver) {
    return NextResponse.json({ error: "Caregiver not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, caregiver });
}

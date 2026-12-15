import { NextResponse, type NextRequest } from "next/server";
import {
  filterCaregivers,
  listPublicCaregivers,
} from "@/lib/caregivers/public";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const caregivers = filterCaregivers(await listPublicCaregivers(), {
    type: params.get("type") ?? undefined,
    q: params.get("q") ?? undefined,
    minRating: params.get("minRating") ?? undefined,
    maxPrice: params.get("maxPrice") ?? undefined,
    lang: params.get("lang") ?? undefined,
    sort: params.get("sort") ?? undefined,
  });
  return NextResponse.json({
    success: true,
    caregivers,
    count: caregivers.length,
  });
}

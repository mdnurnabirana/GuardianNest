/**
 * Admin record search for the command palette.
 * GET /api/search?q=  (admin only, read-only, max 5 hits per type)
 */
import { apiError, requireRole } from "@/lib/auth-guard";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import User from "@/models/User";
import { NextResponse, type NextRequest } from "next/server";

const LIMIT = 5;
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function GET(req: NextRequest) {
  const { response } = await requireRole(["admin"]);
  if (response) return response;

  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ customers: [], caregivers: [], bookings: [] });

  try {
    await connectDB();
    const rx = new RegExp(escapeRegex(q), "i");
    const userFilter = (role: string[]) => ({
      role: { $in: role },
      $or: [{ name: rx }, { email: rx }],
    });

    const [customers, caregivers, bookingsByText, allRecent] = await Promise.all([
      User.find(userFilter(["customer", "user"])).select("name email").limit(LIMIT).lean(),
      User.find(userFilter(["caregiver"])).select("name email").limit(LIMIT).lean(),
      Booking.find({ serviceName: rx }).select("serviceName status").sort({ createdAt: -1 }).limit(LIMIT).lean(),
      // Booking references are the last 8 hex chars of the id, so match those in memory.
      /^[0-9a-f]{3,}$/i.test(q)
        ? Booking.find({}).select("serviceName status").sort({ createdAt: -1 }).limit(500).lean()
        : Promise.resolve([]),
    ]);

    const byRef = allRecent.filter((b) => String(b._id).slice(-8).toLowerCase().includes(q.toLowerCase())).slice(0, LIMIT);
    const seen = new Set<string>();
    const bookings = [...byRef, ...bookingsByText]
      .filter((b) => (seen.has(String(b._id)) ? false : seen.add(String(b._id))))
      .slice(0, LIMIT)
      .map((b) => ({
        id: String(b._id),
        ref: String(b._id).slice(-8).toUpperCase(),
        serviceName: b.serviceName,
        status: b.status,
      }));

    return NextResponse.json({
      customers: customers.map((u) => ({ id: String(u._id), name: u.name, email: u.email })),
      caregivers: caregivers.map((u) => ({ id: String(u._id), name: u.name, email: u.email })),
      bookings,
    });
  } catch (error) {
    console.error("Admin search error:", error);
    return apiError("Search failed", 500);
  }
}

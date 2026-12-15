/**
 * Admin Bookings API
 *
 * GET /api/admin/bookings - Get all bookings (admin only)
 */

import { requireRole } from "@/lib/auth-guard"
import connectDB from "@/lib/mongodb"
import Booking from "@/models/Booking"
import { NextResponse } from "next/server"

export async function GET() {
  const { response } = await requireRole(["admin"])
  if (response) return response
  try {

    await connectDB()

    // Fetch all bookings with user details
    const bookings = await Booking.find({})
      .populate("userId", "name email contact")
      .populate("caregiverId", "name email")
      .sort({ createdAt: -1 })

    return NextResponse.json({ success: true, bookings })
  } catch (error) {
    console.error("Admin fetch bookings error:", error)
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    )
  }
}

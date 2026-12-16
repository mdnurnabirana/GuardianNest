import { auth } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import { createCheckout, moneybagConfigured, newOrderId } from "@/lib/payments/moneybag";
import Booking from "@/models/Booking";
import User from "@/models/User";
import { isValidObjectId } from "mongoose";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!moneybagConfigured()) {
    return NextResponse.json({ error: "Moneybag payments are not set up yet." }, { status: 503 });
  }

  const { bookingId } = (await req.json()) as { bookingId?: string };
  if (!bookingId || !isValidObjectId(bookingId)) {
    return NextResponse.json({ error: "Invalid booking" }, { status: 400 });
  }

  try {
    await connectDB();
    const booking = await Booking.findById(bookingId);
    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    if (booking.userId.toString() !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }
    if (booking.paymentStatus === "Paid") return NextResponse.json({ error: "Booking already paid" }, { status: 400 });
    if (booking.status === "Cancelled") return NextResponse.json({ error: "Booking is cancelled" }, { status: 400 });

    const user = await User.findById(session.user.id);
    if (!user?.contact) {
      return NextResponse.json({ error: "Add a phone number in Settings before paying." }, { status: 400 });
    }

    const origin = process.env.NEXTAUTH_URL ?? req.nextUrl.origin;
    const back = `${origin}/api/payment/moneybag/return`;
    const checkout = await createCheckout({
      order_id: newOrderId(bookingId),
      order_amount: booking.totalCost.toFixed(2),
      order_description: `${booking.serviceName} booking`,
      currency: "BDT",
      success_url: back,
      fail_url: `${origin}/dashboard/customer/bookings?payment=failed`,
      cancel_url: `${origin}/dashboard/customer/bookings?payment=cancelled`,
      // Moneybag cannot reach a localhost URL, so only send it from a public origin.
      ...(origin.startsWith("https://") ? { ipn_url: `${origin}/api/payment/moneybag/webhook` } : {}),
      customer: { name: user.name, email: user.email, phone: user.contact },
    });

    return NextResponse.json({ url: checkout.checkout_url });
  } catch (error) {
    console.error("Moneybag checkout error:", error);
    return NextResponse.json({ error: "Could not start the payment. Try again." }, { status: 502 });
  }
}

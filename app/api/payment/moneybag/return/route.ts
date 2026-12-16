/**
 * Where Moneybag sends the customer after paying. The query string is only a
 * hint; the booking is marked Paid from the server-side verify call.
 */
import { settleMoneybag } from "@/lib/payments/settle";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const origin = process.env.NEXTAUTH_URL ?? req.nextUrl.origin;
  const transactionId = req.nextUrl.searchParams.get("transaction_id");
  const fallback = new URL("/dashboard/customer/bookings?payment=unconfirmed", origin);
  if (!transactionId) return NextResponse.redirect(fallback);

  try {
    const { bookingId } = await settleMoneybag(transactionId);
    if (!bookingId) return NextResponse.redirect(fallback);
    return NextResponse.redirect(new URL(`/payment/success?booking_id=${bookingId}`, origin));
  } catch (error) {
    console.error("Moneybag return error:", error);
    return NextResponse.redirect(fallback);
  }
}

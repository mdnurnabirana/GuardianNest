import { sendBookingConfirmationEmail } from "@/lib/email";
import connectDB from "@/lib/mongodb";
import { bookingIdFromOrder, isPaid, verifyTransaction } from "@/lib/payments/moneybag";
import Booking from "@/models/Booking";
import User from "@/models/User";

export type SettleResult = { bookingId: string | null; paid: boolean };

/**
 * Asks Moneybag about a transaction and marks the matching booking Paid.
 * Safe to call repeatedly (return URL and webhook both do): only the first
 * Unpaid -> Paid flip writes and emails.
 */
export async function settleMoneybag(transactionId: string): Promise<SettleResult> {
  const v = await verifyTransaction(transactionId);
  const bookingId = bookingIdFromOrder(v.order_id);
  if (!bookingId) return { bookingId: null, paid: false };

  await connectDB();
  const booking = await Booking.findById(bookingId);
  if (!booking) return { bookingId: null, paid: false };

  const amountMatches = v.currency === "BDT" && Math.abs(Number(v.amount) - booking.totalCost) < 0.01;
  if (!isPaid(v) || !amountMatches) {
    console.warn("Moneybag payment not settled", { transactionId, status: v.status, verified: v.verified, amountMatches });
    return { bookingId, paid: false };
  }

  const updated = await Booking.findOneAndUpdate(
    { _id: bookingId, paymentStatus: { $ne: "Paid" } },
    { paymentStatus: "Paid", moneybagTransactionId: v.transaction_id, paidAt: new Date() },
    { new: true },
  );

  if (updated) {
    const user = await User.findById(updated.userId);
    if (user?.email) {
      await sendBookingConfirmationEmail({
        to: user.email,
        userName: user.name,
        bookingDetails: {
          serviceName: updated.serviceName,
          duration: updated.duration,
          location: updated.location,
          totalCost: updated.totalCost,
          bookingId,
          status: "Paid",
          createdAt: updated.createdAt ?? new Date(),
        },
      }).catch((error) => console.error("Receipt email failed:", error));
    }
  }
  return { bookingId, paid: true };
}

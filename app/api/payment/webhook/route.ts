import { sendBookingConfirmationEmail } from "@/lib/email"
import connectDB from "@/lib/mongodb"
import Booking from "@/models/Booking"
import User from "@/models/User"
import { NextResponse, type NextRequest } from "next/server"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get("stripe-signature")

  if (!sig || !webhookSecret) {
    return NextResponse.json(
      { error: "Missing stripe-signature header or webhook secret" },
      { status: 400 },
    )
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    console.error("Webhook signature verification failed:", message)
    return NextResponse.json(
      { error: `Webhook Error: ${message}` },
      { status: 400 }
    )
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object

    await connectDB()

    const bookingId = session.metadata?.bookingId

    if (!bookingId) {
      return NextResponse.json({ received: true })
    }

    // Update booking status and send receipt email
    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      {
        paymentStatus: "Paid",
        stripeSessionId: session.id,
        paidAt: new Date(),
      },
      { new: true }
    )

    if (booking) {
      const user = await User.findById(booking.userId)

      if (user?.email) {
        await sendBookingConfirmationEmail({
          to: user.email,
          userName: user.name,
          bookingDetails: {
            serviceName: booking.serviceName,
            duration: booking.duration,
            location: booking.location,
            totalCost: booking.totalCost,
            bookingId: booking._id.toString(),
            status: "Paid",
            createdAt: booking.createdAt ?? new Date(),
          },
        })
      }
    }

    console.log(`Payment successful for booking: ${bookingId}`)
  }

  return NextResponse.json({ received: true })
}

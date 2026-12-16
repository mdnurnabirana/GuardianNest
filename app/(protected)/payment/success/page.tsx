/**
 * Route: /payment/success
 * Stripe returns with ?session_id&booking_id (verified here); Moneybag is
 * verified by its return route first and arrives with ?booking_id only.
 * "Paid" is shown only when the booking itself says so.
 */
"use client";

import { CircleCheck, Clock, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { BookingItem } from "@/lib/types";
import { formatDuration, formatPrice } from "@/lib/utils";

const spinner = (
  <div className="flex justify-center py-24">
    <Loader2 className="size-8 animate-spin text-primary" role="status" aria-label="Checking your payment" />
  </div>
);

function Result() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const bookingId = params.get("booking_id");
  const [booking, setBooking] = useState<BookingItem | null>(null);
  const [loading, setLoading] = useState(Boolean(bookingId));

  useEffect(() => {
    if (!bookingId) return;
    (async () => {
      try {
        if (sessionId) {
          await fetch("/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId, bookingId }),
          });
        }
        const res = await fetch(`/api/bookings/${bookingId}`);
        if (res.ok) setBooking((await res.json()).booking);
      } catch (error) {
        console.error("Payment check failed:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, [bookingId, sessionId]);

  if (loading) return spinner;
  const paid = booking?.paymentStatus === "Paid";

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-16 text-center">
      <span className={`mx-auto flex size-16 items-center justify-center rounded-full ${paid ? "bg-success-soft text-success" : "bg-accent-soft text-primary"}`}>
        {paid ? <CircleCheck className="size-9" /> : <Clock className="size-9" />}
      </span>
      <h1 className="mt-5 font-serif text-3xl font-semibold text-ink">{paid ? "Payment received" : "Payment not confirmed yet"}</h1>
      <p className="mt-2 text-ink-muted">
        {paid
          ? "Your booking is paid. A receipt is on its way to your email."
          : "We have not had confirmation from the payment provider. If money left your account, contact support before paying again."}
      </p>

      {booking ? (
        <dl className="mt-8 divide-y divide-border rounded-xl border border-border bg-surface text-left text-sm">
          {[
            ["Reference", `#${booking._id.slice(-8).toUpperCase()}`],
            ["Service", booking.serviceName],
            ["Duration", formatDuration(booking.duration)],
            [paid ? "Amount paid" : "Amount due", formatPrice(booking.totalCost)],
          ].map(([term, value]) => (
            <div key={term} className="flex justify-between gap-4 px-5 py-3">
              <dt className="text-ink-muted">{term}</dt>
              <dd className="font-medium text-ink tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild className="min-h-11">
          <Link href="/dashboard/customer/bookings">View my bookings</Link>
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={spinner}>
      <Result />
    </Suspense>
  );
}

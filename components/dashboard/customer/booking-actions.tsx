"use client";

import { CreditCard, Star, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ReviewDialog } from "@/components/dashboard/customer/review-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface BookingActionsProps {
  bookingId: string;
  serviceId: string;
  serviceName: string;
  status: string;
  paymentStatus: string;
  reviewed?: boolean;
  compact?: boolean;
}

export function BookingActions({
  bookingId,
  serviceId,
  serviceName,
  status,
  paymentStatus,
  reviewed = false,
  compact = false,
}: BookingActionsProps) {
  const router = useRouter();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const canPay =
    paymentStatus !== "Paid" && (status === "Pending" || status === "Confirmed");
  const canCancel = status === "Pending" || status === "Confirmed";
  const canReview = status === "Completed" && !reviewed;

  const payNow = async () => {
    setPaying(true);
    try {
      const res = await fetch("/api/payment/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.error || "Failed to create payment session");
        setPaying(false);
      }
    } catch {
      toast.error("Error processing payment");
      setPaying(false);
    }
  };

  const cancelBooking = async () => {
    setCancelling(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Cancelled", reason: reason.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not cancel booking");
      toast.success("Booking cancelled");
      setCancelOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel booking");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {canPay ? (
          <Button
            type="button"
            size={compact ? "sm" : "default"}
            className="min-h-10"
            disabled={paying}
            onClick={payNow}
          >
            <CreditCard />
            {paying ? "Redirecting…" : "Pay now"}
          </Button>
        ) : null}

        {canReview ? (
          <Button
            type="button"
            variant="outline"
            size={compact ? "sm" : "default"}
            className="min-h-10"
            onClick={() => setReviewOpen(true)}
          >
            <Star />
            Leave a review
          </Button>
        ) : null}

        {canCancel ? (
          <Button
            type="button"
            variant="ghost"
            size={compact ? "sm" : "default"}
            className="min-h-10 text-danger hover:text-danger"
            onClick={() => setCancelOpen(true)}
          >
            <X />
            Cancel booking
          </Button>
        ) : null}
      </div>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this booking?</DialogTitle>
            <DialogDescription>
              Your {serviceName.toLowerCase()} booking will be cancelled.
              {paymentStatus === "Paid"
                ? " Paid bookings: contact support about refunds."
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor={`cancel-reason-${bookingId}`}>Reason (optional)</Label>
            <Textarea
              id={`cancel-reason-${bookingId}`}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Plans changed, no longer needed"
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={cancelling}
              onClick={() => setCancelOpen(false)}
            >
              Keep booking
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={cancelling}
              onClick={cancelBooking}
            >
              {cancelling ? "Cancelling…" : "Cancel booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ReviewDialog
        bookingId={bookingId}
        serviceName={serviceName}
        open={reviewOpen}
        onOpenChange={setReviewOpen}
      />
    </>
  );
}

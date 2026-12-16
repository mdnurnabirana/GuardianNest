"use client";

import { CalendarClock, CreditCard, EllipsisVertical, Smartphone, Star, X } from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DatePicker } from "@/components/ui/date-picker";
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
  /** Collapse the actions into one row menu (for table cells). */
  menu?: boolean;
}

export function BookingActions({
  bookingId,
  serviceId,
  serviceName,
  status,
  paymentStatus,
  reviewed = false,
  compact = false,
  menu = false,
}: BookingActionsProps) {
  const router = useRouter();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [reason, setReason] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const canPay =
    paymentStatus !== "Paid" && (status === "Pending" || status === "Confirmed");
  const canCancel = status === "Pending" || status === "Confirmed";
  const canReschedule = canCancel;
  const canReview = status === "Completed" && !reviewed;

  const payWith = async (provider: "moneybag" | "stripe") => {
    setPaying(true);
    try {
      const res = await fetch(provider === "moneybag" ? "/api/payment/moneybag/checkout" : "/api/payment/create-checkout", {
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

  const rescheduleBooking = async () => {
    if (!newDate) {
      toast.error("Please choose a new date");
      return;
    }
    setCancelling(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reschedule", scheduledDate: newDate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not reschedule booking");
      toast.success("Booking rescheduled");
      setRescheduleOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not reschedule booking");
    } finally {
      setCancelling(false);
    }
  };

  const cancelBooking = async () => {
    setCancelling(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", reason: reason.trim() || undefined }),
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
      {menu ? (
        canPay || canReview || canCancel ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="icon" className="min-h-10 min-w-10" aria-label={`Actions for ${serviceName}`}>
                <EllipsisVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {canPay ? (
                <DropdownMenuItem disabled={paying} onClick={() => setPayOpen(true)}>
                  <CreditCard /> {paying ? "Redirecting…" : "Pay now"}
                </DropdownMenuItem>
              ) : null}
              {canReview ? (
                <DropdownMenuItem onClick={() => setReviewOpen(true)}>
                  <Star /> Leave a review
                </DropdownMenuItem>
              ) : null}
              {canReschedule ? (
                <DropdownMenuItem onClick={() => setRescheduleOpen(true)}>
                  <CalendarClock /> Reschedule
                </DropdownMenuItem>
              ) : null}
              {canCancel ? (
                <DropdownMenuItem variant="destructive" onClick={() => setCancelOpen(true)}>
                  <X /> Cancel booking
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <span className="text-ink-muted" aria-label="No actions available">—</span>
        )
      ) : (
      <div className="flex flex-wrap gap-2">
        {canPay ? (
          <Button
            type="button"
            size={compact ? "sm" : "default"}
            className="min-h-10"
            disabled={paying}
            onClick={() => setPayOpen(true)}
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

        {canReschedule ? (
          <Button
            type="button"
            variant="outline"
            size={compact ? "sm" : "default"}
            className="min-h-10"
            onClick={() => setRescheduleOpen(true)}
          >
            <CalendarClock />
            Reschedule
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
      )}

      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>How do you want to pay?</DialogTitle>
            <DialogDescription>
              You will finish on the payment provider&apos;s secure page.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            {[
              { id: "moneybag" as const, icon: Smartphone, title: "Moneybag", text: "Mobile wallets and local cards, in BDT" },
              { id: "stripe" as const, icon: CreditCard, title: "Card (Stripe)", text: "International debit and credit cards" },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                disabled={paying}
                onClick={() => payWith(option.id)}
                className="flex items-center gap-4 rounded-lg border border-border bg-surface p-4 text-left transition-colors hover:border-primary hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
              >
                <option.icon className="size-6 shrink-0 text-primary" />
                <span>
                  <span className="block font-semibold text-ink">{option.title}</span>
                  <span className="block text-sm text-ink-muted">{option.text}</span>
                </span>
              </button>
            ))}
          </div>
          {paying ? <p role="status" className="text-sm text-ink-muted">Redirecting…</p> : null}
        </DialogContent>
      </Dialog>

      <Dialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reschedule this booking?</DialogTitle>
            <DialogDescription>
              Pick a new date for your {serviceName.toLowerCase()} booking. Price
              and payment status stay the same.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor={`reschedule-date-${bookingId}`}>New date</Label>
            <DatePicker
              id={`reschedule-date-${bookingId}`}
              value={newDate}
              min={new Date().toLocaleDateString("en-CA")}
              onChange={setNewDate}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={cancelling}
              onClick={() => setRescheduleOpen(false)}
            >
              Keep date
            </Button>
            <Button
              type="button"
              disabled={cancelling || !newDate}
              onClick={rescheduleBooking}
            >
              {cancelling ? "Rescheduling…" : "Reschedule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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

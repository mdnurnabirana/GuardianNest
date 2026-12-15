"use client";

import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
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
import { cn } from "@/lib/utils";

interface ReviewDialogProps {
  bookingId: string;
  serviceName?: string;
  mode?: "create" | "edit";
  reviewId?: string;
  initialRating?: number;
  initialComment?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReviewDialog({
  bookingId,
  serviceName,
  mode = "create",
  reviewId,
  initialRating = 0,
  initialComment = "",
  open,
  onOpenChange,
}: ReviewDialogProps) {
  const router = useRouter();
  const [rating, setRating] = useState(initialRating);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState(initialComment);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (rating === 0) {
      toast.error("Please choose a star rating");
      return;
    }
    setSaving(true);
    try {
      const isCreate = mode === "create";
      const res = await fetch(
        isCreate ? "/api/user/reviews" : `/api/user/reviews/${reviewId}`,
        {
          method: isCreate ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isCreate
              ? { bookingId, rating, comment }
              : { rating, comment },
          ),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save review");
      toast.success(isCreate ? "Thanks for your review" : "Review updated");
      onOpenChange(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save review");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Rate your care" : "Edit your review"}
          </DialogTitle>
          <DialogDescription>
            {serviceName
              ? `How was your ${serviceName} booking?`
              : "How was your booking?"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Your rating</Label>
            <div className="mt-1.5 flex gap-1" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} star${value > 1 ? "s" : ""}`}
                  className="rounded-md p-1 transition-transform hover:scale-110 active:scale-95"
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHovered(value)}
                  onMouseLeave={() => setHovered(0)}
                >
                  <Star
                    className={cn(
                      "size-7 transition-colors",
                      (hovered || rating) >= value
                        ? "fill-warning text-warning"
                        : "text-ink-muted/40",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`review-comment-${bookingId}`}>Your review (optional)</Label>
            <Textarea
              id={`review-comment-${bookingId}`}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What went well? Anything the next family should know?"
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
            Cancel
          </Button>
          <Button type="button" onClick={submit} disabled={saving || rating === 0}>
            {saving ? "Saving…" : mode === "create" ? "Submit review" : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

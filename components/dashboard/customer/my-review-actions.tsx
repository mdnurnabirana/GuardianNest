"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ReviewDialog } from "@/components/dashboard/customer/review-dialog";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface MyReviewActionsProps {
  reviewId: string;
  bookingId: string;
  serviceName?: string;
  rating: number;
  comment: string;
}

export function MyReviewActions({
  reviewId,
  bookingId,
  serviceName,
  rating,
  comment,
}: MyReviewActionsProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const remove = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/user/reviews/${reviewId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Delete failed");
      toast.success("Review deleted");
      setDeleteOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Delete failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-10"
          onClick={() => setEditOpen(true)}
        >
          <Pencil /> Edit
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="min-h-10 text-danger hover:text-danger"
          onClick={() => setDeleteOpen(true)}
        >
          <Trash2 /> Delete
        </Button>
      </div>

      <ReviewDialog
        bookingId={bookingId}
        serviceName={serviceName}
        mode="edit"
        reviewId={reviewId}
        initialRating={rating}
        initialComment={comment}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={remove}
        title="Delete this review?"
        description="Your rating will be removed from the caregiver's profile. This cannot be undone."
        confirmLabel="Delete review"
        destructive
        loading={saving}
      />
    </>
  );
}

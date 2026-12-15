"use client";

import { EyeOff, Eye, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface ReviewActionsProps {
  reviewId: string;
  isHidden: boolean;
}

export function ReviewActions({ reviewId, isHidden }: ReviewActionsProps) {
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  const patchHidden = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/reviews/${reviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHidden: !isHidden }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      toast.success(isHidden ? "Review visible again" : "Review hidden");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/reviews/${reviewId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Delete failed");
      toast.success("Review removed");
      setConfirmDelete(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Delete failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="min-h-10"
          onClick={patchHidden}
          disabled={saving}
        >
          {isHidden ? <Eye /> : <EyeOff />}
          {isHidden ? "Unhide" : "Hide"}
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          className="min-h-10"
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 /> Remove
        </Button>
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        onConfirm={remove}
        title="Remove this review?"
        description="The review will be permanently deleted. This cannot be undone."
        confirmLabel="Remove review"
        destructive
        loading={saving}
      />
    </>
  );
}

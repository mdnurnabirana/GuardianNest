"use client";

import { CircleCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function ScheduleActions({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const complete = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/caregiver/bookings/${bookingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not complete booking");
      toast.success("Booking marked completed — family can now rate you");
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not complete booking");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Button type="button" className="min-h-10" onClick={() => setOpen(true)}>
        <CircleCheck /> Mark completed
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        onConfirm={complete}
        title="Mark this booking completed?"
        description="Only do this after the care visit is finished. The family can then leave you a rating."
        confirmLabel="Mark completed"
        loading={saving}
      />
    </>
  );
}

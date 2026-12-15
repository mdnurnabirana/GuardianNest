"use client";

import { Check, X } from "lucide-react";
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

export function RequestActions({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [declineOpen, setDeclineOpen] = useState(false);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const act = async (action: "accept" | "decline") => {
    setSaving(true);
    try {
      const res = await fetch(`/api/caregiver/bookings/${bookingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, note: note.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");
      toast.success(action === "accept" ? "Request accepted — see your Schedule" : "Request declined");
      setDeclineOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          className="min-h-10"
          disabled={saving}
          onClick={() => act("accept")}
        >
          <Check /> Accept request
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-10 text-danger hover:text-danger"
          disabled={saving}
          onClick={() => setDeclineOpen(true)}
        >
          <X /> Decline
        </Button>
      </div>

      <Dialog open={declineOpen} onOpenChange={setDeclineOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Decline this request?</DialogTitle>
            <DialogDescription>
              The family will see the booking as cancelled. Add a short note
              so support can follow up and find them another caregiver.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor={`decline-note-${bookingId}`}>Note for support (optional)</Label>
            <Textarea
              id={`decline-note-${bookingId}`}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Unavailable that day due to a family commitment"
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => setDeclineOpen(false)}
            >
              Keep request
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={saving}
              onClick={() => act("decline")}
            >
              {saving ? "Declining…" : "Decline request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

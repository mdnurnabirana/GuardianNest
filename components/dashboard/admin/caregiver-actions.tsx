"use client";

import { BadgeCheck, Ban, Eye, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatPrice } from "@/lib/utils";

interface CaregiverActionsProps {
  profileId: string;
  name: string;
  verified: boolean;
  isActive: boolean;
  bio: string;
  services: string[];
  languages: string[];
  location: string;
  hourlyRate: number;
  experienceYears: number;
}

export function CaregiverActions({
  profileId,
  name,
  verified,
  isActive,
  bio,
  services,
  languages,
  location,
  hourlyRate,
  experienceYears,
}: CaregiverActionsProps) {
  const router = useRouter();
  const [confirm, setConfirm] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const patch = async (body: Record<string, unknown>) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/caregivers/${profileId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      toast.success("Caregiver updated");
      setConfirm(null);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        <Button type="button" variant="outline" size="sm" className="min-h-10" onClick={() => setViewOpen(true)}>
          <Eye /> Profile
        </Button>
        <Button
          type="button"
          variant={verified ? "secondary" : "outline"}
          size="sm"
          className="min-h-10"
          onClick={() => patch({ verified: !verified })}
          disabled={saving}
        >
          <BadgeCheck /> {verified ? "Verified" : "Verify"}
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          className="min-h-10"
          onClick={() => setConfirm(isActive ? "suspend" : "activate")}
        >
          {isActive ? <Ban /> : <RotateCcw />}
          {isActive ? "Suspend" : "Activate"}
        </Button>
      </div>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
        onConfirm={() => confirm && patch({ isActive: confirm === "activate" })}
        title={confirm === "suspend" ? `Suspend ${name}?` : `Reactivate ${name}?`}
        description={
          confirm === "suspend"
            ? "Their profile is hidden from new bookings until reactivated. Existing bookings are not changed."
            : "Their profile becomes visible for new bookings again."
        }
        confirmLabel={confirm === "suspend" ? "Suspend" : "Reactivate"}
        destructive={confirm === "suspend"}
        loading={saving}
      />

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{name}</DialogTitle>
            <DialogDescription>
              {location} · {experienceYears} yrs experience ·{" "}
              {formatPrice(hourlyRate)}/hour
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-ink-muted">
            <p>{bio || "No bio provided yet."}</p>
            <p>
              <span className="font-medium text-ink">Services:</span>{" "}
              {services.length ? services.join(", ") : "—"}
            </p>
            <p>
              <span className="font-medium text-ink">Languages:</span>{" "}
              {languages.length ? languages.join(", ") : "—"}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FavouriteButtonProps {
  caregiverId: string;
  caregiverName: string;
  initialFavourite?: boolean;
}

export function FavouriteButton({
  caregiverId,
  caregiverName,
  initialFavourite = false,
}: FavouriteButtonProps) {
  const router = useRouter();
  const [favourite, setFavourite] = useState(initialFavourite);
  const [saving, setSaving] = useState(false);

  const toggle = async () => {
    const next = !favourite;
    setFavourite(next);
    setSaving(true);
    try {
      const res = await fetch("/api/user/favourites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caregiverId, favourite: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update favourites");
      toast.success(
        next ? `${caregiverName} saved to favourites` : `${caregiverName} removed`,
      );
      router.refresh();
    } catch (error) {
      setFavourite(!next);
      toast.error(error instanceof Error ? error.message : "Could not update favourites");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="min-h-10 bg-surface"
      disabled={saving}
      onClick={toggle}
      aria-pressed={favourite}
    >
      <Heart
        className={cn(
          "size-4 transition-transform active:scale-90",
          favourite && "fill-primary text-primary",
        )}
      />
      {favourite ? "Saved" : "Save"}
    </Button>
  );
}

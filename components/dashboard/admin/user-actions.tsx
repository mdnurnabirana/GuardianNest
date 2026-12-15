"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical } from "lucide-react";

interface UserActionsProps {
  userId: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

export function CustomerActions({ userId, name, email, role, isActive }: UserActionsProps) {
  const router = useRouter();
  const [confirm, setConfirm] = useState<
    { title: string; description: string; body: Record<string, unknown> } | null
  >(null);
  const [saving, setSaving] = useState(false);

  const apply = async () => {
    if (!confirm) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(confirm.body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      toast.success("Customer updated");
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
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon" className="min-h-10 min-w-10" aria-label={`Actions for ${name}`}>
            <EllipsisVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <a href={`/dashboard/admin/bookings?search=${encodeURIComponent(email)}`}>View bookings</a>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              setConfirm({
                title: isActive ? `Deactivate ${name}?` : `Reactivate ${name}?`,
                description: isActive
                  ? "They will no longer be able to log in or book until reactivated."
                  : "They will be able to log in and book again.",
                body: { isActive: !isActive },
              })
            }
          >
            {isActive ? "Deactivate account" : "Reactivate account"}
          </DropdownMenuItem>
          {role !== "caregiver" ? (
            <DropdownMenuItem
              onClick={() =>
                setConfirm({
                  title: `Make ${name} a caregiver?`,
                  description: "Their account role changes to caregiver. Existing bookings are not affected.",
                  body: { role: "caregiver" },
                })
              }
            >
              Promote to caregiver
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              onClick={() =>
                setConfirm({
                  title: `Make ${name} a customer?`,
                  description: "Their account role changes back to customer.",
                  body: { role: "customer" },
                })
              }
            >
              Demote to customer
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={(open) => !open && setConfirm(null)}
        onConfirm={apply}
        title={confirm?.title ?? ""}
        description={confirm?.description}
        confirmLabel="Confirm"
        destructive={isActive && confirm?.body.isActive === false}
        loading={saving}
      />
    </>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { settingsSchema, type SettingsInput } from "@/lib/validations/admin";

export function SettingsForm({ settings }: { settings: SettingsInput }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings,
  });

  const onSubmit = async (values: SettingsInput) => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      toast.success("Settings saved");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="settings-name" label="Platform name" required error={errors.platformName?.message}>
          <Input id="settings-name" {...register("platformName")} aria-invalid={!!errors.platformName} />
        </Field>
        <Field id="settings-phone" label="Support phone" required error={errors.supportPhone?.message}>
          <Input id="settings-phone" {...register("supportPhone")} aria-invalid={!!errors.supportPhone} />
        </Field>
      </div>

      <Field id="settings-email" label="Support email" required error={errors.supportEmail?.message}>
        <Input id="settings-email" type="email" {...register("supportEmail")} aria-invalid={!!errors.supportEmail} />
      </Field>

      <Field
        id="settings-fee"
        label="Booking fee (%)"
        required
        error={errors.bookingFeePercent?.message}
        hint="Stored for reporting; booking totals currently charge the service price in full."
      >
        <Input
          id="settings-fee"
          type="number"
          min={0}
          max={50}
          step="0.5"
          {...register("bookingFeePercent", { valueAsNumber: true })}
          aria-invalid={!!errors.bookingFeePercent}
        />
      </Field>

      <Controller
        control={control}
        name="bookingsEnabled"
        render={({ field }) => (
          <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-muted/40 p-4">
            <div>
              <p className="font-medium text-ink">Accept new bookings</p>
              <p className="text-sm text-ink-muted">
                When off, the booking form stops accepting new bookings with a
                clear message. Existing bookings are unaffected.
              </p>
            </div>
            <Switch
              aria-label="Accept new bookings"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </div>
        )}
      />

      <Button type="submit" size="lg" className="min-h-12" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : "Save settings"}
      </Button>
    </form>
  );
}

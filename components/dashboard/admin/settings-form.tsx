"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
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
    reset,
    formState: { errors, isSubmitting, isDirty },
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
      reset(values);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="divide-y divide-border">
      <Section title="Contact details" description="Shown to families who need to reach you.">
        <Field id="settings-name" label="Platform name" required error={errors.platformName?.message}>
          <Input id="settings-name" {...register("platformName")} aria-invalid={!!errors.platformName} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="settings-email" label="Support email" required error={errors.supportEmail?.message}>
            <Input id="settings-email" type="email" {...register("supportEmail")} aria-invalid={!!errors.supportEmail} />
          </Field>
          <Field id="settings-phone" label="Support phone" required error={errors.supportPhone?.message}>
            <Input id="settings-phone" {...register("supportPhone")} aria-invalid={!!errors.supportPhone} />
          </Field>
        </div>
      </Section>

      <Section title="Bookings" description="What families can do, and the fee on record.">
        <Controller
          control={control}
          name="bookingsEnabled"
          render={({ field }) => (
            <div className="flex items-center justify-between gap-4">
              <div>
                <label htmlFor="settings-enabled" className="font-medium text-ink">Accept new bookings</label>
                <p className="text-sm text-ink-muted">
                  When off, the booking form refuses new bookings with a clear message. Existing bookings are unaffected.
                </p>
              </div>
              <Switch id="settings-enabled" checked={field.value} onCheckedChange={field.onChange} />
            </div>
          )}
        />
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
            className="max-w-32"
            {...register("bookingFeePercent", { valueAsNumber: true })}
            aria-invalid={!!errors.bookingFeePercent}
          />
        </Field>
      </Section>

      <div className="sticky bottom-0 -mx-6 -mb-6 flex flex-wrap items-center justify-end gap-3 rounded-b-lg bg-surface px-6 py-4">
        <p className="mr-auto text-sm text-ink-muted" role="status">
          {isDirty ? "You have unsaved changes." : "All changes saved."}
        </p>
        <Button type="button" variant="ghost" disabled={!isDirty || isSubmitting} onClick={() => reset()}>
          Discard
        </Button>
        <Button type="submit" size="lg" disabled={!isDirty || isSubmitting}>
          {isSubmitting ? "Saving…" : "Save settings"}
        </Button>
      </div>
    </form>
  );
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 py-6 first:pt-0 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div>
        <h2 className="font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-ink-muted">{description}</p>
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

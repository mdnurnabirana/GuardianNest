"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";
import {
  caregiverSettingsSchema,
  type CaregiverSettingsInput,
} from "@/lib/validations/caregiver";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

const SERVICE_OPTIONS = [
  { value: "child", label: "Baby & child care" },
  { value: "elderly", label: "Elderly companionship" },
  { value: "sick", label: "Sick care at home" },
] as const;

export function CaregiverSettingsForm({
  initial,
}: {
  initial: CaregiverSettingsInput;
}) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CaregiverSettingsInput>({
    resolver: zodResolver(
      caregiverSettingsSchema,
    ) as unknown as Resolver<CaregiverSettingsInput>,
    defaultValues: initial,
  });

  const onSubmit = async (values: CaregiverSettingsInput) => {
    try {
      const res = await fetch("/api/caregiver/settings", {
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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Controller
        control={control}
        name="isActive"
        render={({ field }) => (
          <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-muted/40 p-4">
            <div>
              <p className="font-medium text-ink">Accepting new bookings</p>
              <p className="text-sm text-ink-muted">
                When off, your profile stays visible but new requests pause.
                Existing bookings are not affected.
              </p>
            </div>
            <Switch
              aria-label="Accepting new bookings"
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </div>
        )}
      />

      <fieldset>
        <legend className="text-sm font-medium text-ink">
          Service types <span className="text-danger">*</span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SERVICE_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-3.5 py-2 text-sm text-ink transition-colors has-checked:border-primary has-checked:bg-accent-soft"
            >
              <input
                type="checkbox"
                value={option.value}
                className="size-4 accent-primary"
                {...register("services")}
              />
              {option.label}
            </label>
          ))}
        </div>
        {errors.services?.message ? (
          <p role="alert" className="mt-1.5 text-sm font-medium text-danger">
            {errors.services.message}
          </p>
        ) : null}
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="cg-payout-method" label="Payout method" hint="bKash, Nagad, bank transfer…">
          <Input id="cg-payout-method" {...register("payoutMethod")} placeholder="e.g. bKash" />
        </Field>
        <Field id="cg-payout-details" label="Payout details" hint="Number or account GuardianNest should use.">
          <Input id="cg-payout-details" {...register("payoutDetails")} placeholder="01XXX-XXXXXX" />
        </Field>
      </div>
      <p className="text-xs text-ink-muted">
        Payout details are stored on your profile for our operations team.
        Earnings shown in this dashboard are booking totals — final payouts
        are confirmed by support.
      </p>

      <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
        <p className="font-medium text-ink">Email notifications</p>
        <Controller
          control={control}
          name="notificationPrefs.emailBookings"
          render={({ field }) => (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-ink-muted">New requests and booking updates</span>
              <Switch aria-label="Booking emails" checked={field.value} onCheckedChange={field.onChange} />
            </div>
          )}
        />
        <Controller
          control={control}
          name="notificationPrefs.emailPromotions"
          render={({ field }) => (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-ink-muted">Offers and occasional updates</span>
              <Switch aria-label="Promotional emails" checked={field.value} onCheckedChange={field.onChange} />
            </div>
          )}
        />
      </div>

      <Button type="submit" size="lg" className="min-h-12" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : "Save settings"}
      </Button>
    </form>
  );
}

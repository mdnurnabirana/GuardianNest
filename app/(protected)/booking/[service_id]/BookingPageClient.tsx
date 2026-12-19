"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, CalendarCheck, CircleCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";
import type { LocationEntry, ServiceItem } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import {
  bookingFormSchema,
  calculateBookingTotal,
  type BookingFormInput,
} from "@/lib/validations/booking";
import { Toaster } from "@/components/ui/sonner";
import { useSupport } from "@/components/support-context";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const STEPS = ["Service & duration", "Date & place", "Care notes", "Review & pay"] as const;

interface BookingPageClientProps {
  service: ServiceItem;
  divisionsData: string[];
  locationsData: LocationEntry[];
  caregiverId?: string;
  caregiverName?: string | null;
  bookingFeePercent: number;
  bookingsEnabled: boolean;
}

export default function BookingPageClient({
  service,
  divisionsData,
  locationsData,
  caregiverId,
  caregiverName,
  bookingFeePercent,
  bookingsEnabled,
}: BookingPageClientProps) {
  const support = useSupport();
  const router = useRouter();
  const [step, setStep] = useState(0);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormInput>({
    resolver: zodResolver(
      bookingFormSchema,
    ) as unknown as Resolver<BookingFormInput>,
    defaultValues: {
      durationValue: 1,
      durationUnit: "hours",
      scheduledDate: "",
      division: "",
      district: "",
      city: "",
      area: "",
      address: "",
      careNotes: "",
    },
  });

  const watched = watch();
  const districts = useMemo(
    () =>
      watched.division
        ? [...new Set(locationsData.filter((l) => l.region === watched.division).map((l) => l.district))]
        : [],
    [locationsData, watched.division],
  );
  const cities = useMemo(() => {
    if (!watched.division || !watched.district) return [];
    const loc = locationsData.find(
      (l) => l.region === watched.division && l.district === watched.district,
    );
    return loc ? [loc.city, ...(loc.covered_area ?? [])] : [];
  }, [locationsData, watched.division, watched.district]);

  const pricing = useMemo(
    () =>
      calculateBookingTotal(
        service,
        { value: Number(watched.durationValue) || 0, unit: watched.durationUnit },
        bookingFeePercent,
      ),
    [service, watched.durationValue, watched.durationUnit, bookingFeePercent],
  );

  const nextStep = async () => {
    const fieldsByStep: Array<Array<keyof BookingFormInput>> = [
      ["durationValue", "durationUnit"],
      ["scheduledDate", "division", "district", "city", "area", "address"],
      ["careNotes"],
      [],
    ];
    const valid = await trigger(fieldsByStep[step]);
    if (valid) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const onSubmit = async (values: BookingFormInput) => {
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.service_id,
          caregiverId: caregiverId || undefined,
          duration: { value: values.durationValue, unit: values.durationUnit },
          scheduledDate: values.scheduledDate,
          location: {
            division: values.division,
            district: values.district,
            city: values.city,
            area: values.area,
            address: values.address,
          },
          careNotes: values.careNotes?.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create booking");
      toast.success("Booking created — see My Bookings to pay");
      router.push("/dashboard/customer/bookings");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  };

  if (!bookingsEnabled) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-serif text-3xl font-semibold text-ink">Bookings are paused</h1>
        <p className="mt-3 text-ink-muted">
          GuardianNest is temporarily not accepting new bookings. Please call
          support and we will help you arrange care.
        </p>
        <Button asChild className="mt-6 min-h-11">
          <a href={support.phoneHref}>Call {support.phone}</a>
        </Button>
      </div>
    );
  }

  const selectClassName = "w-full";

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 md:py-14">
      <Toaster position="top-center" />
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">
        Book {service.name}
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ink md:text-4xl">
        Book this service
      </h1>
      <ol className="mt-8 flex flex-wrap gap-2" aria-label="Booking steps">
        {STEPS.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              aria-current={i === step ? "step" : undefined}
              onClick={() => i < step && setStep(i)}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors",
                i === step
                  ? "border-primary bg-primary text-primary-foreground"
                  : i < step
                    ? "border-primary/40 bg-accent-soft text-primary"
                    : "border-border bg-surface text-ink-muted",
              )}
            >
              <span className="tabular-nums">{i + 1}.</span> {label}
            </button>
          </li>
        ))}
      </ol>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 rounded-xl border border-border bg-surface p-6 md:p-8" noValidate>
        {step === 0 ? (
          <fieldset className="space-y-5">
            <legend className="sr-only">Service and duration</legend>
            <div className="rounded-lg bg-accent-soft/60 p-4">
              <p className="font-serif text-lg font-semibold text-ink">{service.name}</p>
              <p className="mt-1 text-sm text-ink-muted">
                {formatPrice(service.chargePerHour)}/hour · {formatPrice(service.chargePerDay)}/day
                {caregiverName ? ` · with ${caregiverName}` : " · caregiver assigned by GuardianNest"}
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="bk-value" label="How long?" required error={errors.durationValue?.message}>
                <Input
                  id="bk-value"
                  type="number"
                  min={1}
                  step={1}
                  {...register("durationValue", { valueAsNumber: true })}
                  aria-invalid={!!errors.durationValue}
                />
              </Field>
              <Field id="bk-unit" label="Unit" required error={errors.durationUnit?.message}>
                <Controller
                  control={control}
                  name="durationUnit"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="bk-unit" className={selectClassName}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hours">Hours</SelectItem>
                        <SelectItem value="days">Days</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>
          </fieldset>
        ) : null}

        {step === 1 ? (
          <fieldset className="space-y-5">
            <legend className="sr-only">Date and place</legend>
            <Field id="bk-date" label="Care date" required error={errors.scheduledDate?.message}>
              <Controller
                control={control}
                name="scheduledDate"
                render={({ field }) => (
                  <DatePicker
                    id="bk-date"
                    value={field.value ?? ""}
                    onChange={(v) => field.onChange(v)}
                    min={new Date().toLocaleDateString("en-CA")}
                    invalid={!!errors.scheduledDate}
                  />
                )}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="bk-division" label="Division" required error={errors.division?.message}>
                <Controller
                  control={control}
                  name="division"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(v) => {
                        field.onChange(v);
                        setValue("district", "", { shouldValidate: true });
                        setValue("city", "", { shouldValidate: true });
                      }}
                    >
                      <SelectTrigger id="bk-division" className={selectClassName}>
                        <SelectValue placeholder="Select division" />
                      </SelectTrigger>
                      <SelectContent>
                        {divisionsData.map((d) => (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field id="bk-district" label="District" required error={errors.district?.message}>
                <Controller
                  control={control}
                  name="district"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      disabled={!watched.division}
                      onValueChange={(v) => {
                        field.onChange(v);
                        setValue("city", "", { shouldValidate: true });
                      }}
                    >
                      <SelectTrigger id="bk-district" className={selectClassName}>
                        <SelectValue placeholder={watched.division ? "Select district" : "Division first"} />
                      </SelectTrigger>
                      <SelectContent>
                        {districts.map((d) => (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field id="bk-city" label="City / area" required error={errors.city?.message}>
                <Controller
                  control={control}
                  name="city"
                  render={({ field }) => (
                    <Select value={field.value} disabled={!watched.district} onValueChange={field.onChange}>
                      <SelectTrigger id="bk-city" className={selectClassName}>
                        <SelectValue placeholder={watched.district ? "Select city/area" : "District first"} />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field id="bk-area" label="Specific area" required error={errors.area?.message}>
                <Input id="bk-area" {...register("area")} placeholder="e.g. Mirpur 10" aria-invalid={!!errors.area} />
              </Field>
            </div>

            <Field id="bk-address" label="Full address" required error={errors.address?.message} hint="House, road, landmark — so your caregiver can find you easily.">
              <Input id="bk-address" {...register("address")} placeholder="House / flat, road, landmark" aria-invalid={!!errors.address} />
            </Field>
          </fieldset>
        ) : null}

        {step === 2 ? (
          <fieldset className="space-y-5">
            <legend className="sr-only">Care notes</legend>
            <Field
              id="bk-notes"
              label="Care notes for your caregiver"
              hint="Illness, medication, food, routines, pets at home — anything that helps them care well."
              error={errors.careNotes?.message}
            >
              <Textarea
                id="bk-notes"
                rows={5}
                {...register("careNotes")}
                aria-invalid={!!errors.careNotes}
              />
            </Field>
          </fieldset>
        ) : null}

        {step === 3 ? (
          <div className="space-y-5">
            <h2 className="font-serif text-xl font-semibold text-ink">Review your booking</h2>
            <dl className="space-y-2 text-[15px] text-ink-muted">
              <p><span className="font-medium text-ink">Service:</span> {service.name}{caregiverName ? ` with ${caregiverName}` : ""}</p>
              <p><span className="font-medium text-ink">Duration:</span> {watched.durationValue} {watched.durationUnit}</p>
              <p><span className="font-medium text-ink">Date:</span> {watched.scheduledDate || "—"}</p>
              <p><span className="font-medium text-ink">Where:</span> {watched.address}, {watched.area}, {watched.city}, {watched.district}, {watched.division}</p>
              {watched.careNotes ? (
                <p><span className="font-medium text-ink">Notes:</span> {watched.careNotes}</p>
              ) : null}
            </dl>

            <div className="rounded-lg bg-accent-soft/60 p-4 text-sm tabular-nums">
              <p className="flex justify-between">
                <span>Service ({watched.durationValue} {watched.durationUnit})</span>
                <span>{formatPrice(pricing.subtotal)}</span>
              </p>
              <p className="mt-1 flex justify-between text-ink-muted">
                <span>Platform fee ({bookingFeePercent}%)</span>
                <span>{formatPrice(pricing.fee)}</span>
              </p>
              <p className="mt-2 flex justify-between border-t border-primary/20 pt-2 text-base font-semibold text-ink">
                <span>Total due</span>
                <span>{formatPrice(pricing.total)}</span>
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                No payment is taken now. Pay securely after confirming — receipt by email.
              </p>
            </div>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft /> Back
          </Button>

          {step < STEPS.length - 1 ? (
            <Button type="button" className="min-h-11" onClick={nextStep}>
              Continue <ArrowRight />
            </Button>
          ) : (
            <Button type="submit" size="lg" className="min-h-12" disabled={isSubmitting}>
              <CalendarCheck />
              {isSubmitting ? "Creating booking…" : "Confirm booking"}
            </Button>
          )}
        </div>

        <p className="mt-4 flex items-start gap-2 text-xs text-ink-muted">
          <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" />
          Background-checked caregiver · Secure payment · Email invoice &amp; printable receipt
        </p>
      </form>
    </div>
  );
}

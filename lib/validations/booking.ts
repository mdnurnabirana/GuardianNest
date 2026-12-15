import { z } from "zod";

export const bookingLocationSchema = z.object({
  division: z.string().trim().min(1, "Division is required"),
  district: z.string().trim().min(1, "District is required"),
  city: z.string().trim().min(1, "City is required"),
  area: z.string().trim().min(1, "Area is required"),
  address: z.string().trim().min(1, "Full address is required"),
});

/** POST /api/bookings payload. totalCost is deliberately absent —
 * the server always recomputes the price from catalogue rates. */
export const bookingCreateSchema = z.object({
  serviceId: z.string().trim().min(1, "Service is required"),
  caregiverId: z.string().trim().optional(),
  duration: z.object({
    value: z.number().int().min(1, "Duration must be at least 1").max(720),
    unit: z.enum(["hours", "days"]),
  }),
  scheduledDate: z.string().min(1, "Please choose a date").optional(),
  location: bookingLocationSchema,
  careNotes: z.string().trim().max(1000, "Care notes are too long").optional(),
});

export type BookingCreateInput = z.infer<typeof bookingCreateSchema>;

/** Flat RHF form shape for the booking page (transformed before submit). */
export const bookingFormSchema = z.object({
  durationValue: z.number().int().min(1, "Duration must be at least 1").max(720),
  durationUnit: z.enum(["hours", "days"]),
  scheduledDate: z.string().min(1, "Please choose a date"),
  division: z.string().trim().min(1, "Division is required"),
  district: z.string().trim().min(1, "District is required"),
  city: z.string().trim().min(1, "City is required"),
  area: z.string().trim().min(1, "Area is required"),
  address: z.string().trim().min(1, "Full address is required"),
  careNotes: z.string().trim().max(1000, "Care notes are too long").optional(),
});

export type BookingFormInput = z.infer<typeof bookingFormSchema>;

/** Server-side price: catalogue subtotal + platform fee (from settings). */
export function calculateBookingTotal(
  service: { chargePerHour: number; chargePerDay: number },
  duration: { value: number; unit: "hours" | "days" },
  bookingFeePercent: number,
) {
  const subtotal =
    duration.unit === "hours"
      ? duration.value * service.chargePerHour
      : duration.value * service.chargePerDay;
  const fee = Math.round((subtotal * bookingFeePercent) / 100);
  return { subtotal, fee, total: subtotal + fee };
}

export function parseScheduledDate(value: string): Date | null {
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isPastScheduledDate(value: string): boolean {
  const today = new Date().toLocaleDateString("en-CA");
  return value < today;
}

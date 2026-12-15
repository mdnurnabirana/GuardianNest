import { z } from "zod";

export const caregiverServicesSchema = z
  .array(z.enum(["child", "elderly", "sick"]))
  .min(1, "Choose at least one service");

export const caregiverProfileSchema = z.object({
  bio: z.string().trim().max(2000, "Bio is too long").default(""),
  services: caregiverServicesSchema,
  location: z.string().trim().min(1, "Location is required"),
  hourlyRate: z.number().min(0, "Rate cannot be negative"),
  experienceYears: z.number().int().min(0).max(60),
  languages: z.array(z.string().trim().min(1)).max(10).default([]),
});

export type CaregiverProfileInput = z.infer<typeof caregiverProfileSchema>;

export const caregiverSettingsSchema = z.object({
  isActive: z.boolean(),
  services: caregiverServicesSchema,
  payoutMethod: z.string().trim().max(100, "Too long").default(""),
  payoutDetails: z.string().trim().max(500, "Too long").default(""),
  notificationPrefs: z.object({
    emailBookings: z.boolean(),
    emailPromotions: z.boolean(),
  }),
});

export type CaregiverSettingsInput = z.infer<typeof caregiverSettingsSchema>;

export const caregiverBookingActionSchema = z.object({
  action: z.enum(["accept", "decline", "complete"]),
  note: z.string().trim().max(500, "Note is too long").optional(),
});

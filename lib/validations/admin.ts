import { z } from "zod";

export const bookingUpdateSchema = z.object({
  status: z
    .enum(["Pending", "Confirmed", "Completed", "Cancelled", "Disputed"])
    .optional(),
  caregiverId: z.string().nullable().optional(),
});

export const userPatchSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(["customer", "caregiver", "admin", "user"]).optional(),
});

export const caregiverPatchSchema = z.object({
  verified: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const reviewPatchSchema = z.object({
  isHidden: z.boolean(),
});

export const settingsSchema = z.object({
  platformName: z.string().trim().min(1, "Platform name is required"),
  supportEmail: z.string().trim().email("Invalid email format"),
  supportPhone: z.string().trim().min(1, "Support phone is required"),
  bookingFeePercent: z.number().min(0).max(50),
  bookingsEnabled: z.boolean(),
});

export type SettingsInput = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: SettingsInput = {
  platformName: "GuardianNest",
  supportEmail: "info@guardiannest.app",
  supportPhone: "+880 1234-567890",
  bookingFeePercent: 5,
  bookingsEnabled: true,
};

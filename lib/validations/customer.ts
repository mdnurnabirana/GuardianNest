import { z } from "zod";

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(1, "Name is required").optional(),
  contact: z.string().trim().min(1, "Contact number is required").optional(),
  profileImage: z.string().nullable().optional(),
  notificationPrefs: z
    .object({
      emailBookings: z.boolean().optional(),
      emailPromotions: z.boolean().optional(),
    })
    .optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(6, "Password must be at least 6 characters long")
      .refine((v) => /[A-Z]/.test(v) && /[a-z]/.test(v), {
        message:
          "Password must contain at least one uppercase and one lowercase letter",
      }),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const favouriteToggleSchema = z.object({
  caregiverId: z.string().trim().min(1, "caregiverId is required"),
  favourite: z.boolean(),
});

export const reviewCreateSchema = z.object({
  bookingId: z.string().min(1, "bookingId is required"),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000, "Review is too long").default(""),
});

export const reviewPatchSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000, "Review is too long").default(""),
});

export const customerBookingUpdateSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("cancel"),
    reason: z.string().trim().max(500, "Reason is too long").optional(),
  }),
  z.object({
    action: z.literal("reschedule"),
    scheduledDate: z.string().min(1, "Please choose a new date"),
  }),
]);

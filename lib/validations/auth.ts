import { z } from "zod";

/** Rules shown live in the UI (single source of truth for client + server). */
export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { id: "case", label: "Upper and lowercase letters", test: (v: string) => /[A-Z]/.test(v) && /[a-z]/.test(v) },
  { id: "number", label: "At least one number", test: (v: string) => /\d/.test(v) },
] as const;

export const passwordSchema = z
  .string()
  .min(1, "Password is required")
  .refine((v) => PASSWORD_RULES.every((r) => r.test(v)), {
    message: "Password does not meet the requirements below",
  });

const nidSchema = z
  .string()
  .trim()
  .regex(/^(\d{10}|\d{13}|\d{17})$/, "NID must be 10, 13 or 17 digits");

const contactSchema = z
  .string()
  .trim()
  .min(1, "Contact number is required")
  .refine((v) => {
    const digits = v.replace(/[\s()+-]/g, "");
    return /^\d{10,15}$/.test(digits);
  }, "Enter a valid phone number");

export const registerSchema = z.object({
  nidNo: nidSchema,
  name: z.string().trim().min(1, "Name is required"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Invalid email format"),
  contact: contactSchema,
  password: passwordSchema,
  profileImage: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

/** Client form adds the confirm field; it is never sent to the API. */
export const registerFormSchema = registerSchema
  .extend({ confirmPassword: z.string().min(1, "Please confirm your password") })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterFormValues = z.infer<typeof registerFormSchema>;

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Invalid email format"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is required"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Camera, Loader2, X } from "lucide-react"
import { signIn } from "next-auth/react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { AuthHeading, AuthNotice } from "@/components/auth/auth-heading"
import { GoogleButton, OrDivider } from "@/components/auth/google-button"
import { PasswordRules } from "@/components/auth/password-rules"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { safeCallbackUrl } from "@/lib/safe-redirect"
import { registerFormSchema, type RegisterFormValues } from "@/lib/validations/auth"
import { cn } from "@/lib/utils"

const STEP_FIELDS: (keyof RegisterFormValues)[][] = [
  ["name", "email", "password", "confirmPassword"],
  ["nidNo", "contact"],
]

export function RegisterForm() {
  const router = useRouter()
  const callbackUrl = safeCallbackUrl(useSearchParams().get("callbackUrl"))
  const [step, setStep] = useState(0)
  const [formError, setFormError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", nidNo: "", contact: "", profileImage: "" },
  })
  const password = watch("password")
  const profileImage = watch("profileImage")

  async function onPickPhoto(file?: File) {
    if (!file) return
    if (!file.type.startsWith("image/")) return toast.error("Choose an image file.")
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5 MB.")
    setUploading(true)
    try {
      const body = new FormData()
      body.append("image", file)
      const res = await fetch("/api/upload/image", { method: "POST", body })
      const data = await res.json()
      if (!res.ok || !data.url) throw new Error(data.error)
      setValue("profileImage", data.url)
    } catch {
      toast.error("Photo upload failed. You can add one later in settings.")
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  async function next() {
    if (await trigger(STEP_FIELDS[0])) {
      setStep(1)
      setTimeout(() => setFocus("nidNo"), 0)
    }
  }

  const onSubmit = handleSubmit(async ({ confirmPassword: _c, ...values }) => {
    void _c
    setFormError(null)
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      })
      const data = await res.json()
      if (!res.ok) {
        const msg = data.error || "Registration failed."
        if (/email/i.test(msg)) setStep(0)
        setFormError(msg)
        return
      }
      const signed = await signIn("credentials", { email: values.email, password: values.password, redirect: false })
      toast.success("Account created. Welcome to GuardianNest!")
      router.replace(signed?.error ? "/login" : (callbackUrl ?? "/dashboard/customer"))
      router.refresh()
    } catch {
      setFormError("Something went wrong. Please try again.")
    }
  })

  return (
    <div className="space-y-6">
      <AuthHeading
        title="Create your account"
        description={step === 0 ? "Step 1 of 2 · Your login" : "Step 2 of 2 · Verification details"}
      />

      <ol className="flex gap-2" aria-label="Progress">
        {["Account", "Details"].map((label, i) => (
          <li key={label} className="flex-1" aria-current={i === step ? "step" : undefined}>
            <span className={cn("block h-1 rounded-full transition-colors", i <= step ? "bg-primary" : "bg-border")} />
            <span className={cn("mt-1.5 block text-xs font-medium", i === step ? "text-ink" : "text-ink-muted")}>{label}</span>
          </li>
        ))}
      </ol>

      {formError ? <AuthNotice>{formError}</AuthNotice> : null}

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <div className={cn("space-y-4", step !== 0 && "hidden")}>
          <Field id="reg-name" label="Full name" required error={errors.name?.message}>
            <Input id="reg-name" autoComplete="name" autoFocus placeholder="Your full name"
              aria-invalid={!!errors.name} aria-describedby={errors.name ? "reg-name-error" : undefined} {...register("name")} />
          </Field>
          <Field id="reg-email" label="Email" required error={errors.email?.message}>
            <Input id="reg-email" type="email" autoComplete="email" placeholder="you@example.com"
              aria-invalid={!!errors.email} aria-describedby={errors.email ? "reg-email-error" : undefined} {...register("email")} />
          </Field>
          <Field id="reg-password" label="Password" required error={errors.password?.message}>
            <PasswordInput id="reg-password" autoComplete="new-password"
              aria-invalid={!!errors.password} aria-describedby={errors.password ? "reg-password-error" : undefined} {...register("password")} />
          </Field>
          {password ? <PasswordRules value={password} /> : null}
          <Field id="reg-confirm" label="Confirm password" required error={errors.confirmPassword?.message}>
            <PasswordInput id="reg-confirm" autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword} aria-describedby={errors.confirmPassword ? "reg-confirm-error" : undefined} {...register("confirmPassword")} />
          </Field>
          <Button type="button" size="lg" className="w-full" onClick={next}>Continue</Button>
        </div>

        <div className={cn("space-y-4", step !== 1 && "hidden")}>
          <Field id="reg-nid" label="National ID (NID)" required error={errors.nidNo?.message}
            hint="10, 13 or 17 digits. Used to verify identity; never shown publicly.">
            <Input id="reg-nid" inputMode="numeric" autoComplete="off" placeholder="e.g. 1990123456789"
              aria-invalid={!!errors.nidNo} aria-describedby={errors.nidNo ? "reg-nid-error" : "reg-nid-hint"} {...register("nidNo")} />
          </Field>
          <Field id="reg-contact" label="Phone number" required error={errors.contact?.message}>
            <Input id="reg-contact" type="tel" autoComplete="tel" placeholder="+880 1XXX-XXXXXX"
              aria-invalid={!!errors.contact} aria-describedby={errors.contact ? "reg-contact-error" : undefined} {...register("contact")} />
          </Field>

          <div className="flex items-center gap-4 rounded-md border border-border bg-surface p-3">
            <span className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-ink-muted">
              {profileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profileImage} alt="Your profile photo" className="size-full object-cover" />
              ) : uploading ? <Loader2 className="size-5 animate-spin" /> : <Camera className="size-5" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">Profile photo <span className="font-normal text-ink-muted">(optional)</span></p>
              <p className="text-xs text-ink-muted">JPG or PNG, up to 5 MB.</p>
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Upload profile photo"
              onChange={(e) => onPickPhoto(e.target.files?.[0])} />
            {profileImage ? (
              <Button type="button" variant="ghost" size="icon" aria-label="Remove photo" onClick={() => setValue("profileImage", "")}>
                <X />
              </Button>
            ) : (
              <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
                {uploading ? "Uploading…" : "Upload"}
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="outline" size="lg" onClick={() => setStep(0)}>Back</Button>
            <Button type="submit" size="lg" className="flex-1" disabled={isSubmitting || uploading}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : null}
              {isSubmitting ? "Creating account…" : "Create account"}
            </Button>
          </div>
        </div>
      </form>

      {step === 0 ? (
        <>
          <OrDivider />
          <GoogleButton callbackUrl={callbackUrl ?? "/dashboard/customer"} label="Sign up with Google" />
        </>
      ) : null}

      <p className="text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">Log in</Link>
      </p>
    </div>
  )
}

"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { getSession, signIn } from "next-auth/react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Loader2 } from "lucide-react"
import { AuthHeading, AuthNotice, authErrorMessage } from "@/components/auth/auth-heading"
import { GoogleButton, OrDivider } from "@/components/auth/google-button"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { roleHomePath } from "@/lib/roles"
import { safeCallbackUrl } from "@/lib/safe-redirect"
import { loginSchema } from "@/lib/validations/auth"
import type { z } from "zod"

type LoginValues = z.infer<typeof loginSchema>

const DEMO = [
  { label: "Admin", email: "adminone@gmail.com", password: "User#1" },
  { label: "Customer", email: "userone@gmail.com", password: "User#1" },
  { label: "Caregiver", email: "caregiverone@gmail.com", password: "User#1" },
]

export function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const callbackUrl = safeCallbackUrl(params.get("callbackUrl"))
  const [formError, setFormError] = useState<string | null>(authErrorMessage(params.get("error")))

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    const result = await signIn("credentials", { ...values, redirect: false })
    if (!result || result.error) {
      setFormError(authErrorMessage(result?.code ?? result?.error) ?? "Invalid email or password.")
      return
    }
    const session = await getSession()
    router.replace(callbackUrl ?? roleHomePath(session?.user?.role))
    router.refresh()
  })

  return (
    <div className="space-y-6">
      <AuthHeading title="Welcome back" description="Log in to manage your bookings." />

      {formError ? <AuthNotice>{formError}</AuthNotice> : null}

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field id="login-email" label="Email" error={errors.email?.message}>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email")}
          />
        </Field>

        <Field id="login-password" label="Password" error={errors.password?.message}>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "login-password-error" : undefined}
            {...register("password")}
          />
          <div className="flex justify-end pt-1">
            <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
        </Field>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" /> : null}
          {isSubmitting ? "Logging in…" : "Log in"}
        </Button>
      </form>

      <OrDivider />
      <GoogleButton callbackUrl={callbackUrl ?? "/dashboard"} label="Continue with Google" />

      {process.env.NODE_ENV !== "production" ? (
        <div className="rounded-md border border-dashed border-border p-3">
          <p className="text-xs font-medium tracking-wide text-ink-muted uppercase">Dev only · demo accounts</p>
          <div className="mt-2 flex gap-2">
            {DEMO.map((d) => (
              <Button
                key={d.label}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setValue("email", d.email, { shouldValidate: true })
                  setValue("password", d.password, { shouldValidate: true })
                }}
              >
                Fill {d.label}
              </Button>
            ))}
          </div>
        </div>
      ) : null}

      <p className="text-center text-sm text-ink-muted">
        New to GuardianNest?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}

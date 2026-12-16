"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { getSession, signIn } from "next-auth/react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { HeartHandshake, Loader2, ShieldCheck, UserRound } from "lucide-react"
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

// Public on purpose: this is a demo project (same accounts as scripts/seed.mjs).
const DEMO = [
  { label: "Admin", email: "adminone@gmail.com", password: "User#1", icon: ShieldCheck },
  { label: "Customer", email: "userone@gmail.com", password: "User#1", icon: UserRound },
  { label: "Caregiver", email: "caregiverone@gmail.com", password: "User#1", icon: HeartHandshake },
]

export function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const callbackUrl = safeCallbackUrl(params.get("callbackUrl"))
  const [demo, setDemo] = useState<string | null>(null)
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

      <div className="rounded-xl border border-primary/30 bg-accent-soft p-3">
        <p id="demo-accounts" className="text-sm font-semibold text-ink">Try a demo account</p>
        <p className="text-xs text-ink-muted">Pick a role to fill the form, then log in.</p>
        <div role="group" aria-labelledby="demo-accounts" className="mt-3 grid grid-cols-3 gap-2">
          {DEMO.map((d) => (
            <button
              key={d.label}
              type="button"
              aria-pressed={demo === d.label}
              onClick={() => {
                setDemo(d.label)
                setValue("email", d.email, { shouldValidate: true })
                setValue("password", d.password, { shouldValidate: true })
              }}
              className="flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-1 py-2 text-xs font-medium text-ink transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              <d.icon className="size-5" />
              {d.label}
            </button>
          ))}
        </div>
      </div>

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


      <p className="text-center text-sm text-ink-muted">
        New to GuardianNest?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}

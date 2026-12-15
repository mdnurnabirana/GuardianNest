import type { ReactNode } from "react"

export function AuthHeading({ title, description }: { title: string; description?: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">{title}</h1>
      {description ? <p className="text-sm text-ink-muted">{description}</p> : null}
    </div>
  )
}

export function AuthNotice({ tone = "danger", children }: { tone?: "danger" | "info"; children: ReactNode }) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={
        tone === "danger"
          ? "rounded-md border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
          : "rounded-md border border-border bg-accent-soft px-3.5 py-2.5 text-sm text-ink"
      }
    >
      {children}
    </div>
  )
}

const ERROR_MESSAGES: Record<string, string> = {
  CredentialsSignin: "Invalid email or password.",
  inactive_account: "This account has been deactivated. Contact support to restore access.",
  too_many_attempts: "Too many attempts. Wait a few minutes, then try again.",
  OAuthAccountNotLinked: "That email is already registered with a password. Log in with it instead.",
  AccessDenied: "Access was denied. Try again or use another sign-in method.",
  Configuration: "Sign-in is temporarily unavailable. Please try again shortly.",
}

export function authErrorMessage(code?: string | null) {
  if (!code) return null
  return ERROR_MESSAGES[code] ?? "Sign-in failed. Please try again."
}

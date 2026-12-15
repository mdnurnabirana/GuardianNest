import { redirect } from "next/navigation"
import { Suspense } from "react"
import { LoginForm } from "@/components/auth/login-form"
import { auth } from "@/lib/auth"
import { roleHomePath } from "@/lib/roles"

export const metadata = { title: "Log in — GuardianNest" }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>
}) {
  const session = await auth()
  const { callbackUrl, error } = await searchParams
  // A callbackUrl means the proxy just bounced a protected route (stale or
  // unreadable token): showing the form avoids a redirect loop.
  if (session?.user && !error && !callbackUrl) {
    redirect(roleHomePath(session.user.role))
  }
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  )
}

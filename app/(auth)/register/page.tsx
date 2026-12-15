import { redirect } from "next/navigation"
import { Suspense } from "react"
import { RegisterForm } from "@/components/auth/register-form"
import { auth } from "@/lib/auth"
import { roleHomePath } from "@/lib/roles"

export const metadata = { title: "Create account — GuardianNest" }

export default async function RegisterPage() {
  const session = await auth()
  if (session?.user) redirect(roleHomePath(session.user.role))
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  )
}

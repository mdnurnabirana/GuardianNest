"use client"

import { signIn } from "next-auth/react"
import { useState } from "react"
import { toast } from "sonner"
import GoogleIcon from "@/components/icons/GoogleIcon"
import { Button } from "@/components/ui/button"

export function GoogleButton({ callbackUrl, label }: { callbackUrl: string; label: string }) {
  const [pending, setPending] = useState(false)
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={pending}
      onClick={async () => {
        setPending(true)
        try {
          await signIn("google", { callbackUrl })
        } catch {
          toast.error("Google sign-in failed. Please try again.")
          setPending(false)
        }
      }}
    >
      <GoogleIcon size={18} />
      {label}
    </Button>
  )
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-xs font-medium tracking-wide text-ink-muted uppercase" role="separator">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

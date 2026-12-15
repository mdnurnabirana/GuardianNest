/**
 * Providers Component
 *
 * Client-side wrapper for NextAuth SessionProvider.
 * This component wraps the app in NextAuth session context.
 *
 * Must be a client component because SessionProvider uses React hooks.
 */

"use client"

import { SessionProvider } from "next-auth/react"
import type { ReactNode } from "react"

export default function Providers({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>
}

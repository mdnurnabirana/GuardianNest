/**
 * Root Layout
 *
 * This is the main layout component that wraps all pages.
 * It includes:
 * - Global styles
 * - Providers for NextAuth session
 * - Navbar and Footer
 * - Toast notifications
 *
 * All pages inherit this layout.
 */

import { Cursor } from "@/components/motion/cursor"
import { ScrollProgress } from "@/components/motion/scroll-progress"
import Footer from "@/components/Footer"
import Navbar from "@/components/Navbar"
import Providers from "@/components/Providers"
import type { Metadata } from "next"
import { Fraunces, Inter } from "next/font/google"
import { Toaster } from "react-hot-toast"
import "./globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
})

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "GuardianNest — Trusted Caregiver Booking",
  description:
    "Professional and compassionate caregiving services for babies, elderly, and sick people. Book verified care services easily across Bangladesh.",
  keywords: "caregiving, baby care, elderly care, sick care, Bangladesh, Dhaka",
  openGraph: {
    title: "GuardianNest — Trusted Caregiver Booking",
    description:
      "Professional and compassionate caregiving services for babies, elderly, and sick people. Book verified care services easily across Bangladesh.",
    type: "website",
    siteName: "GuardianNest",
  },
  twitter: {
    card: "summary_large_image",
    title: "GuardianNest — Trusted Caregiver Booking",
    description:
      "Professional and compassionate caregiving services for babies, elderly, and sick people. Book verified care services easily across Bangladesh.",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${fraunces.variable} bg-background font-sans text-ink antialiased`}>
        <Providers>
          <ScrollProgress />
          <Cursor />
          {/* Toast Notifications */}
          <Toaster position="top-center" />

          {/* Navigation Bar */}
          <Navbar />

          {/* Main Content */}
          <main className="min-h-screen">{children}</main>

          {/* Footer */}
          <Footer />
        </Providers>
      </body>
    </html>
  )
}

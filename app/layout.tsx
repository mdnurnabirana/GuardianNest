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

import { ScrollProgress } from "@/components/motion/scroll-progress"
import { RouteMain } from "@/components/layout/RouteMain"
import { SiteFooter } from "@/components/layout/SiteFooter"
import { SiteHeader } from "@/components/layout/SiteHeader"
import Providers from "@/components/Providers"
import type { Metadata } from "next"
import { Fraunces, Inter } from "next/font/google"
import { buildThemeCss, themeBootScript } from "@/lib/theme"
import { SupportProvider } from "@/components/support-context"
import { BrandingProvider } from "@/components/brand/branding-context"
import { getBranding } from "@/lib/branding"
import { getSupport } from "@/lib/support"
import { getTheme } from "@/lib/theme-server"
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
  metadataBase: new URL(
    process.env.NEXTAUTH_URL?.replace(/\/$/, "") || "http://localhost:3000",
  ),
  icons: {
    icon: "/icon.svg",
  },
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
    images: [
      {
        url: "/images/hero-main.jpg",
        width: 864,
        height: 1152,
        alt: "GuardianNest caregiver with an elderly woman at home",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GuardianNest — Trusted Caregiver Booking",
    description:
      "Professional and compassionate caregiving services for babies, elderly, and sick people. Book verified care services easily across Bangladesh.",
    images: ["/images/hero-main.jpg"],
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [theme, support, branding] = await Promise.all([getTheme(), getSupport(), getBranding()])
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <style id="gn-theme" dangerouslySetInnerHTML={{ __html: buildThemeCss(theme) }} />
        <script dangerouslySetInnerHTML={{ __html: themeBootScript(theme.mode) }} />
      </head>
      <body
        className={`${inter.variable} ${fraunces.variable} bg-background font-sans text-ink antialiased`}>
        <Providers>
          <SupportProvider value={support}>
          <BrandingProvider value={branding}>
          <ScrollProgress />
          {/* Toasts: Sonner mounts per surface (auth layout, dashboard shell). */}

          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[70] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
          >
            Skip to main content
          </a>

          {/* Site header */}
          <SiteHeader />

          <RouteMain>{children}</RouteMain>

          {/* Site footer */}
          <SiteFooter />
          </BrandingProvider>
          </SupportProvider>
        </Providers>
      </body>
    </html>
  )
}

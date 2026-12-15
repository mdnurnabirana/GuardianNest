/**
 * Custom 404 Not Found Page
 *
 * Displayed when user navigates to a non-existent page.
 * Inspired by Welleden template design.
 */

"use client"

import Link from "next/link"
import { ArrowLeft, Home } from "lucide-react"

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-2xl">
        {/* 404 Number */}
        <h1 className="text-9xl font-bold text-primary mb-4">404</h1>

        {/* Message */}
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Page Not Found</h2>
        <p className="text-lg opacity-70 mb-8">
          Sorry, the page you&apos;re looking for doesn&apos;t exist or has been
          moved.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-4 justify-center">
          <Link href="/" className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover">
            <Home />
            Go to Homepage
          </Link>
          <button
            onClick={() => window.history.back()}
            className="inline-flex h-11 items-center gap-2 rounded-md border border-input bg-surface px-5 text-sm font-medium hover:bg-muted"
          >
            <ArrowLeft />
            Go Back
          </button>
        </div>

        {/* Helpful Links */}
        <div className="mt-12">
          <p className="text-sm opacity-70 mb-4">Helpful links:</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/services" className="text-primary underline-offset-4 hover:underline">
              Browse Services
            </Link>
            <Link href="/about" className="text-primary underline-offset-4 hover:underline">
              About Us
            </Link>
            <Link href="/dashboard" className="text-primary underline-offset-4 hover:underline">
              My Bookings
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

import { ShieldCheck } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import { Toaster } from "@/components/ui/sonner"
import { statusBg } from "@/lib/status-code"

/** Colour-code strip: the catalog-sleeve signature, decoded by the legend. */
const CODES = ["Pending", "Confirmed", "Completed", "Cancelled", "Disputed"].map((t) => ({ c: statusBg(t), t }))

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
    <Toaster position="top-center" />
    <div className="grid min-h-screen w-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-8 sm:px-10">
        <Link href="/" className="inline-flex w-fit items-center gap-2 font-semibold text-ink" aria-label="GuardianNest home">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <ShieldCheck className="size-4.5" strokeWidth={1.75} />
          </span>
          GuardianNest
        </Link>
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>

      <aside className="relative hidden overflow-hidden bg-sidebar lg:block" aria-label="About GuardianNest">
        <Image
          src="/images/auth-panel.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-45 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-sidebar via-sidebar/70 to-sidebar/30" />
        <div className="relative flex h-full flex-col justify-between p-12 text-sidebar-foreground">
          <p className="text-xs font-medium tracking-[0.18em] text-sidebar-foreground/60 uppercase">
            Verified home care · Bangladesh
          </p>
          <div>
            <p className="max-w-md text-3xl leading-tight font-semibold tracking-tight text-white xl:text-4xl">
              Care you can trust, booked in minutes.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-sidebar-foreground/80">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 shrink-0 text-sidebar-primary" />
                NID-verified, background-checked caregivers
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 shrink-0 text-sidebar-primary" />
                Secure Stripe payments with receipts
              </li>
            </ul>
            <div className="mt-10 border-t border-white/15 pt-4" aria-hidden="true">
              <div className="flex h-2 gap-1">
                {CODES.map((k) => (
                  <span key={k.t} className={`${k.c} flex-1 rounded-[2px]`} />
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[11px] tracking-wide text-sidebar-foreground/60 uppercase">
                {CODES.map((k) => (
                  <span key={k.t}>{k.t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
    </>
  )
}

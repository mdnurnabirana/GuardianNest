import { ShieldCheck, Star } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto grid min-h-screen w-full lg:grid-cols-2">
      <Toaster position="top-center" />
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-2xl">{children}</div>
      </div>

      <aside className="relative hidden overflow-hidden lg:block" aria-label="About GuardianNest">
        <Image
          src="/images/auth-panel.jpg"
          alt="Caregiver holding a family member's hands"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-secondary-900/70" />
        <div className="relative flex h-full flex-col justify-end p-10 xl:p-14">
          <p className="max-w-md font-serif text-3xl leading-snug font-semibold text-white xl:text-4xl">
            “Care you can trust, booked in minutes.”
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-secondary-100">
            <li className="flex items-center gap-2">
              <ShieldCheck className="size-4 shrink-0 text-primary-300" />
              Background-checked &amp; ID-verified caregivers
            </li>
            <li className="flex items-center gap-2">
              <Star className="size-4 shrink-0 text-primary-300" />
              Rated 4.9/5 by families across Bangladesh
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

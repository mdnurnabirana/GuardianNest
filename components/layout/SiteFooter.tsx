"use client";

import { Headset, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/brand/brand-logo";
import { useSupport } from "@/components/support-context";
import { isAuthRoute } from "@/lib/auth-routes";
import {
  FacebookIcon,
  InstagramIcon,
  TwitterIcon,
} from "@/components/icons/BrandIcons";

const SERVICE_LINKS = [
  { href: "/service/baby-care", label: "Baby Care" },
  { href: "/service/elderly-care", label: "Elderly Care" },
  { href: "/service/sick-care", label: "Sick Care" },
];

const COMPANY_LINKS = [
  { href: "/about", label: "About us" },
  { href: "/caregivers", label: "Our caregivers" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
];

const SUPPORT_LINKS = [
  { href: "/login", label: "Login" },
  { href: "/register", label: "Create account" },
  { href: "/dashboard/customer/bookings", label: "My bookings" },
];

export function SiteFooter() {
  const support = useSupport();
  const pathname = usePathname();
  const year = new Date().getFullYear();

  // Dashboard routes render their own app shell (Step 07) — no marketing footer.
  if (pathname?.startsWith("/dashboard") || isAuthRoute(pathname)) return null;

  return (
    <footer className="bg-secondary-900 text-secondary-100">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <BrandLogo
              surface="dark"
              fallback={
                <p className="font-serif text-2xl font-semibold text-white">
                  Guardian<span className="text-primary-300">Nest</span>
                </p>
              }
            />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-secondary-200">
              Professional, background-checked caregiving for babies, elderly,
              and sick family members — across Bangladesh.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-secondary-200">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary-300" />
                Background-checked &amp; ID-verified caregivers
              </li>
              <li className="flex items-center gap-2">
                <Headset className="size-4 text-primary-300" />
                Insured bookings · 24/7 family support
              </li>
            </ul>
            <div className="mt-6 flex gap-3">
              {[
                { label: "Facebook", href: "https://facebook.com", Icon: FacebookIcon },
                { label: "Twitter", href: "https://twitter.com", Icon: TwitterIcon },
                { label: "Instagram", href: "https://instagram.com", Icon: InstagramIcon },
              ].map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`GuardianNest on ${label}`}
                  className="flex size-10 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:scale-105 hover:bg-primary-600"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Services">
            <p className="text-sm font-semibold tracking-wide text-white uppercase">
              Services
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-secondary-200 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company">
            <p className="text-sm font-semibold tracking-wide text-white uppercase">
              Company
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-secondary-200 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-sm font-semibold tracking-wide text-white uppercase">
              Support
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-secondary-200 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-5 space-y-2 text-sm text-secondary-200">
              <li>
                <a href={`mailto:${support.email}`} className="flex items-center gap-2 hover:text-white">
                  <Mail className="size-4" /> {support.email}
                </a>
              </li>
              <li>
                <a href={support.phoneHref} className="flex items-center gap-2 hover:text-white">
                  <Phone className="size-4" /> {support.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-4" /> Dhaka, Bangladesh
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm text-secondary-300 sm:flex-row">
          <p>© {year} GuardianNest. All rights reserved.</p>
          <p>Trusted care across Bangladesh — vetted · insured · supported.</p>
        </div>
      </div>
    </footer>
  );
}

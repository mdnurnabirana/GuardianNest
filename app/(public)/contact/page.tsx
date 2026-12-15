import { Headset, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/home/contact-form";
import { Reveal } from "@/components/motion/reveal";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Contact Us — GuardianNest",
  description:
    "Talk to GuardianNest support any time — phone, email, or message. 24/7 help finding and booking trusted caregivers across Bangladesh.",
};

const CHANNELS = [
  {
    icon: Phone,
    title: "Call us (24/7)",
    lines: ["+880 1234-567890"],
    href: "tel:+8801234567890",
    label: "Call +880 1234-567890",
  },
  {
    icon: Mail,
    title: "Email",
    lines: ["info@guardiannest.app"],
    href: "mailto:info@guardiannest.app",
    label: "Email info@guardiannest.app",
  },
  {
    icon: MapPin,
    title: "Where we serve",
    lines: ["All eight divisions of Bangladesh"],
    href: "/caregivers",
    label: "See caregivers by area",
  },
  {
    icon: Headset,
    title: "Existing booking?",
    lines: ["Manage or reschedule from My Bookings"],
    href: "/dashboard/customer/bookings",
    label: "Go to My Bookings",
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <PageHeader
        eyebrow="Contact"
        title="Talk to a real person, any time"
        description="Questions about booking, pricing, or a visit already booked? Send a message or call — our support team answers 24/7."
      />

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        <Reveal>
          <ul className="space-y-4">
            {CHANNELS.map((channel) => (
              <li key={channel.title}>
                <a
                  href={channel.href}
                  aria-label={channel.label}
                  className="flex items-start gap-4 rounded-lg border border-border bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-primary">
                    <channel.icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <span>
                    <span className="block font-semibold text-ink">{channel.title}</span>
                    {channel.lines.map((line) => (
                      <span key={line} className="mt-0.5 block text-sm text-ink-muted">
                        {line}
                      </span>
                    ))}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="rounded-xl border border-border bg-surface p-6 md:p-8">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Send us a message
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              We usually reply within a few hours.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

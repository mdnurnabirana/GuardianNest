import { Headset, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/home/contact-form";
import { Reveal } from "@/components/motion/reveal";
import { PageHeader } from "@/components/ui/page-header";
import { getSupport } from "@/lib/support";

export const metadata: Metadata = {
  title: "Contact Us — GuardianNest",
  description:
    "Talk to GuardianNest support any time — phone, email, or message. 24/7 help finding and booking trusted caregivers across Bangladesh.",
};

const channels = (support: { email: string; phone: string; phoneHref: string }) => [
  {
    icon: Phone,
    title: "Call us (24/7)",
    lines: [support.phone],
    href: support.phoneHref,
    label: `Call ${support.phone}`,
  },
  {
    icon: Mail,
    title: "Email",
    lines: [support.email],
    href: `mailto:${support.email}`,
    label: `Email ${support.email}`,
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

export default async function ContactPage() {
  const support = await getSupport();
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
            {channels(support).map((channel) => (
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

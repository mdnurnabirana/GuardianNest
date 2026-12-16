import { ArrowRight, Clock, Heart, Shield, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HowItWorks } from "@/components/home/how-it-works";
import { Reveal } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "About Us — GuardianNest",
  description:
    "Learn about GuardianNest — Bangladesh's trusted caregiving platform connecting families with professional, background-checked caregivers.",
};

const VALUES = [
  {
    icon: Heart,
    title: "Compassionate care",
    description:
      "Every family member deserves love, dignity, and professional care — at home, on their terms.",
  },
  {
    icon: Shield,
    title: "Trusted & verified",
    description:
      "Thorough background checks, ID verification, and care-skills assessment before anyone's first booking.",
  },
  {
    icon: Clock,
    title: "24/7 availability",
    description:
      "Care round the clock, and a support team that answers day or night when plans change.",
  },
  {
    icon: Users,
    title: "Family first",
    description:
      "We treat your loved ones like our own family — with honest updates after every visit.",
  },
];

export default function AboutPage() {
  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <PageHeader
          eyebrow="About GuardianNest"
          title="Professional, compassionate care — close to home"
          description="GuardianNest connects families across Bangladesh with verified caregivers for babies, elderly parents, and sick loved ones, so no family has to navigate care alone."
        />

        <Reveal className="mt-12">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center font-serif text-3xl font-semibold text-ink">
              Our mission
            </h2>
            <p className="mt-4 text-center text-lg leading-relaxed text-ink-muted">
              Finding the right person to care for your loved one should not
              depend on chance or connections. We built GuardianNest so any
              family, in any city or village across Bangladesh, can book a
              background-checked caregiver in minutes, pay securely, and get a
              clear written summary after every visit.
            </p>
          </div>
        </Reveal>

        <Reveal className="mt-12">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl shadow-lg">
            <Image
              src="/images/about-team.jpg"
              alt="GuardianNest caregivers smiling together at home"
              fill
              sizes="(min-width: 1024px) 1200px, 100vw"
              className="object-cover"
            />
          </div>
        </Reveal>

        <section aria-label="Our values" className="mt-16">
          <Reveal className="text-center">
            <h2 className="font-serif text-3xl font-semibold text-ink">Our values</h2>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value, i) => (
              <Reveal key={value.title} delay={i * 0.08} className="h-full">
                <SpotlightCard className="h-full p-6 text-center">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-accent-soft text-primary">
                    <value.icon className="size-6" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-4 font-serif text-lg font-semibold text-ink">
                    {value.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {value.description}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </section>
      </div>

      <HowItWorks />

      <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="rounded-xl bg-ink dark:bg-surface dark:ring-1 dark:ring-border px-6 py-12 text-center md:px-12">
            <h2 className="font-serif text-3xl font-semibold text-white">
              Ready to meet your caregiver?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-secondary-200">
              Join hundreds of families who trust GuardianNest for care at
              home. Your first booking takes about two minutes.
            </p>
            <Button
              asChild
              size="lg"
              className="mt-7 min-h-12 bg-primary px-7 text-base text-primary-foreground hover:bg-primary-hover"
            >
              <Link href="/services">
                Explore services
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </>
  );
}

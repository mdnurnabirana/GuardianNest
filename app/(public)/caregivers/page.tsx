import type { Metadata } from "next";
import Link from "next/link";
import { CaregiverCard } from "@/components/home/featured-caregivers";
import { Reveal } from "@/components/motion/reveal";
import { featuredCaregivers } from "@/lib/constants/caregivers";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Caregivers — GuardianNest",
  description:
    "Meet GuardianNest's background-checked, ID-verified caregivers for baby, elderly, and sick care across Bangladesh.",
};

const FILTERS = [
  { value: "all", label: "All caregivers" },
  { value: "child", label: "Baby care" },
  { value: "elderly", label: "Elderly care" },
  { value: "sick", label: "Sick care" },
] as const;

export default async function CaregiversPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const active = FILTERS.some((f) => f.value === type) ? (type as string) : "all";
  const caregivers =
    active === "all"
      ? featuredCaregivers
      : featuredCaregivers.filter((c) => c.category === active);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <PageHeader
        eyebrow="Our caregivers"
        title="Verified people, rated by families"
        description="Every GuardianNest caregiver is ID-verified, background-checked, and rated after each booking. Filter by the care your family needs."
      />

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter caregivers by service">
        {FILTERS.map((filter) => (
          <Link
            key={filter.value}
            href={filter.value === "all" ? "/caregivers" : `/caregivers?type=${filter.value}`}
            aria-current={active === filter.value ? "true" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
              active === filter.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-ink hover:bg-accent-soft",
            )}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      {caregivers.length > 0 ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {caregivers.map((caregiver, i) => (
            <Reveal key={caregiver.id} delay={(i % 3) * 0.08} className="h-full">
              <CaregiverCard caregiver={caregiver} />
            </Reveal>
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-10"
          title="No caregivers in this category yet"
          description="Try another category, or call us — we are adding verified caregivers every week."
        />
      )}
    </div>
  );
}

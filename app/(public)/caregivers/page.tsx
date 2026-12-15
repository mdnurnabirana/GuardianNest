import { Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CaregiverCard } from "@/components/home/featured-caregivers";
import { Reveal } from "@/components/motion/reveal";
import { filterCaregivers, listPublicCaregivers } from "@/lib/caregivers/public";
import { auth } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/ui/page-header";
import User from "@/models/User";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Caregivers — GuardianNest",
  description:
    "Meet GuardianNest's background-checked, ID-verified caregivers for baby, elderly, and sick care across Bangladesh. Filter by service, rating, language, and price.",
};

const TYPE_LINKS = [
  { value: "all", label: "All caregivers" },
  { value: "child", label: "Baby care" },
  { value: "elderly", label: "Elderly care" },
  { value: "sick", label: "Sick care" },
] as const;

const selectClass =
  "flex h-11 w-full items-center rounded-md border border-input bg-background px-3 text-sm text-ink focus-visible:ring-2 focus-visible:ring-ring";

export default async function CaregiversPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    q?: string;
    minRating?: string;
    maxPrice?: string;
    lang?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;
  const session = await auth();
  const [allCaregivers] = await Promise.all([listPublicCaregivers()]);
  const caregivers = filterCaregivers(allCaregivers, params);
  const activeType = params.type ?? "all";

  let favouriteIds = new Set<string>();
  if (session?.user?.id) {
    await connectDB();
    const user = await User.findById(session.user.id)
      .select("favouriteCaregiverIds")
      .lean();
    favouriteIds = new Set(user?.favouriteCaregiverIds ?? []);
  }

  const hasFilters =
    Boolean(params.q || params.lang || params.maxPrice || params.minRating) ||
    activeType !== "all";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <PageHeader
        eyebrow="Our caregivers"
        title="Verified people, rated by families"
        description="Every GuardianNest caregiver is ID-verified and background-checked. Filter by the care your family needs — results update in the URL, so you can share a shortlist."
      />

      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by service type">
        {TYPE_LINKS.map((link) => {
          const href =
            link.value === "all"
              ? "/caregivers"
              : `/caregivers?type=${link.value}`;
          return (
            <Link
              key={link.value}
              href={href}
              aria-current={activeType === link.value ? "true" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
                activeType === link.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface text-ink hover:bg-accent-soft",
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </div>

      <form
        method="get"
        className="mt-6 grid gap-4 rounded-xl border border-border bg-surface p-5 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]"
        aria-label="Search and filter caregivers"
      >
        <input type="hidden" name="type" value={activeType} />
        <div className="space-y-1.5">
          <Label htmlFor="cg-q">Search name or area</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" />
            <Input id="cg-q" name="q" defaultValue={params.q ?? ""} placeholder="e.g. Dhaka, Nusrat" className="pl-9" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cg-lang">Language</Label>
          <Input id="cg-lang" name="lang" defaultValue={params.lang ?? ""} placeholder="Bangla, English…" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cg-rating">Minimum rating</Label>
          <select id="cg-rating" name="minRating" defaultValue={params.minRating ?? ""} className={selectClass}>
            <option value="">Any rating</option>
            <option value="4.5">4.5★ &amp; up</option>
            <option value="4.8">4.8★ &amp; up</option>
            <option value="4.9">4.9★ &amp; up</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cg-sort">Sort by</Label>
          <select id="cg-sort" name="sort" defaultValue={params.sort ?? "rating"} className={selectClass}>
            <option value="rating">Highest rated</option>
            <option value="priceLow">Price: low to high</option>
            <option value="priceHigh">Price: high to low</option>
            <option value="experience">Most experienced</option>
          </select>
        </div>
        <div className="flex items-end gap-2">
          <Button type="submit" className="min-h-11">
            <Search /> Search
          </Button>
          {hasFilters ? (
            <Button asChild type="button" variant="ghost" className="min-h-11">
              <Link href="/caregivers">Clear</Link>
            </Button>
          ) : null}
        </div>
        <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
          <Label htmlFor="cg-maxprice">Max hourly rate (৳)</Label>
          <Input id="cg-maxprice" name="maxPrice" type="number" min={0} defaultValue={params.maxPrice ?? ""} placeholder="e.g. 300" />
        </div>
      </form>

      <p className="mt-6 text-sm text-ink-muted" role="status">
        {caregivers.length} caregiver{caregivers.length === 1 ? "" : "s"} found
        {params.q ? ` for “${params.q}”` : ""}
      </p>

      {caregivers.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {caregivers.map((caregiver, i) => (
            <Reveal key={caregiver.id} delay={(i % 3) * 0.08} className="h-full">
              <CaregiverCard
                caregiver={caregiver}
                showFavouriteToggle={!!session}
                favouriteInitial={favouriteIds.has(caregiver.id)}
              />
            </Reveal>
          ))}
        </div>
      ) : (
        <EmptyState
          className="mt-6"
          title="No caregivers match these filters"
          description="Try a wider search or a lower minimum rating — new verified caregivers join every week."
          action={
            <Button asChild className="min-h-11">
              <Link href="/caregivers">Clear all filters</Link>
            </Button>
          }
        />
      )}
    </div>
  );
}

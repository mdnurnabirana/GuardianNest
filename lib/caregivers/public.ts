import {
  featuredCaregivers,
  type FeaturedCaregiver,
} from "@/lib/constants/caregivers";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import CaregiverProfile from "@/models/CaregiverProfile";

const CATEGORY_ROLE: Record<string, string> = {
  child: "Baby Care Specialist",
  elderly: "Elderly Care Companion",
  sick: "Sick Care Assistant",
};

type PopulatedProfile = {
  userId: { name?: string; profileImage?: string | null };
  bio?: string;
  services?: string[];
  location?: string;
  hourlyRate?: number;
  experienceYears?: number;
  languages?: string[];
  ratingAvg?: number;
  reviewCount?: number;
};

function mapProfile(
  profile: PopulatedProfile,
  userId: string,
  bookingsCount: number,
): FeaturedCaregiver {
  const services = profile.services ?? [];
  const category = (["child", "elderly", "sick"] as const).find((s) =>
    services.includes(s),
  ) ?? "elderly";
  return {
    id: userId,
    name: profile.userId?.name ?? "GuardianNest Caregiver",
    role: CATEGORY_ROLE[category],
    category,
    rating: profile.ratingAvg ?? 0,
    reviews: profile.reviewCount ?? 0,
    bookings: bookingsCount,
    location: profile.location || "Bangladesh",
    hourlyRate: profile.hourlyRate ?? 0,
    experienceYears: profile.experienceYears ?? 0,
    languages: profile.languages ?? [],
    image: profile.userId?.profileImage || featuredCaregivers[0].image,
    bio: profile.bio || "GuardianNest verified caregiver.",
  };
}

/** Active DB caregiver profiles (public-safe shape), DB first. */
export async function listDbCaregivers(): Promise<FeaturedCaregiver[]> {
  await connectDB();
  const profiles = await CaregiverProfile.find({ isActive: true })
    .populate("userId", "name profileImage isActive")
    .lean();
  const active = profiles.filter((p) => {
    const user = p.userId as unknown as { isActive?: boolean } | null;
    return user && user.isActive !== false;
  });
  return Promise.all(
    active.map(async (profile) => {
      const userId = String(
        (profile.userId as unknown as { _id: string })._id ?? profile.userId,
      );
      const bookings = await Booking.countDocuments({ caregiverId: userId });
      return mapProfile(
        profile as unknown as PopulatedProfile,
        userId,
        bookings,
      );
    }),
  );
}

/** Merged public list: real DB profiles first, then placeholder featured data. */
export async function listPublicCaregivers(): Promise<FeaturedCaregiver[]> {
  const dbCaregivers = await listDbCaregivers();
  return [...dbCaregivers, ...featuredCaregivers];
}

export async function getPublicCaregiver(
  id: string,
): Promise<FeaturedCaregiver | null> {
  const fromConstants = featuredCaregivers.find((c) => c.id === id);
  if (fromConstants) return fromConstants;
  if (!/^[0-9a-f]{24}$/i.test(id)) return null;

  await connectDB();
  const profile = await CaregiverProfile.findOne({ userId: id })
    .populate("userId", "name profileImage")
    .lean();
  if (!profile) return null;
  const bookings = await Booking.countDocuments({ caregiverId: id });
  return mapProfile(
    profile as unknown as PopulatedProfile,
    id,
    bookings,
  );
}

export interface CaregiverFilters {
  type?: string;
  q?: string;
  minRating?: string;
  maxPrice?: string;
  lang?: string;
  sort?: string;
}

export function filterCaregivers(
  caregivers: FeaturedCaregiver[],
  filters: CaregiverFilters,
): FeaturedCaregiver[] {
  let result = [...caregivers];

  if (filters.type && filters.type !== "all") {
    result = result.filter((c) => c.category === filters.type);
  }
  if (filters.q?.trim()) {
    const q = filters.q.trim().toLowerCase();
    result = result.filter((c) =>
      [c.name, c.location, c.role].join(" ").toLowerCase().includes(q),
    );
  }
  const minRating = filters.minRating ? Number(filters.minRating) : NaN;
  if (Number.isFinite(minRating)) {
    result = result.filter((c) => c.rating >= minRating);
  }
  const maxPrice = filters.maxPrice ? Number(filters.maxPrice) : NaN;
  if (Number.isFinite(maxPrice) && maxPrice > 0) {
    result = result.filter((c) => c.hourlyRate <= maxPrice);
  }
  if (filters.lang?.trim()) {
    const lang = filters.lang.trim().toLowerCase();
    result = result.filter((c) =>
      c.languages.some((l) => l.toLowerCase().includes(lang)),
    );
  }

  switch (filters.sort) {
    case "priceLow":
      result.sort((a, b) => a.hourlyRate - b.hourlyRate);
      break;
    case "priceHigh":
      result.sort((a, b) => b.hourlyRate - a.hourlyRate);
      break;
    case "experience":
      result.sort((a, b) => b.experienceYears - a.experienceYears);
      break;
    case "rating":
    default:
      result.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      break;
  }

  return result;
}

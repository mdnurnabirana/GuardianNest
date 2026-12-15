import type { FeaturedCaregiver } from "@/lib/constants/caregivers";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import Review from "@/models/Review";
import CaregiverProfile from "@/models/CaregiverProfile";

const FALLBACK_IMAGE = "/images/avatar-1.jpg";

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
    image: profile.userId?.profileImage || FALLBACK_IMAGE,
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

/** Public list: active DB caregiver profiles only. */
export async function listPublicCaregivers(): Promise<FeaturedCaregiver[]> {
  return listDbCaregivers();
}

export async function getPublicCaregiver(
  id: string,
): Promise<FeaturedCaregiver | null> {
  if (!/^[0-9a-f]{24}$/i.test(id)) return null;

  await connectDB();
  const profile = await CaregiverProfile.findOne({ userId: id, isActive: true })
    .populate("userId", "name profileImage isActive")
    .lean();
  const user = profile?.userId as unknown as { isActive?: boolean } | null;
  if (!profile || !user || user.isActive === false) return null;
  const bookings = await Booking.countDocuments({ caregiverId: id });
  return mapProfile(profile as unknown as PopulatedProfile, id, bookings);
}

export interface PublicReview {
  id: string;
  userName: string;
  photoURL: string;
  rating: number;
  review: string;
  serviceType: string;
  caregiverName: string;
}

/** Latest visible written reviews, newest first, for the home page. */
export async function listPublicReviews(limit = 9): Promise<PublicReview[]> {
  await connectDB();
  const reviews = await Review.find({ isHidden: { $ne: true }, comment: { $ne: "" } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("customerId", "name profileImage")
    .populate("caregiverId", "name")
    .populate("bookingId", "serviceName")
    .lean();
  return reviews.map((r) => {
    const customer = r.customerId as unknown as { name?: string; profileImage?: string | null } | null;
    const caregiver = r.caregiverId as unknown as { name?: string } | null;
    const booking = r.bookingId as unknown as { serviceName?: string } | null;
    return {
      id: String(r._id),
      userName: customer?.name ?? "GuardianNest family",
      photoURL: customer?.profileImage || FALLBACK_IMAGE,
      rating: r.rating,
      review: r.comment,
      serviceType: booking?.serviceName ?? "Care service",
      caregiverName: caregiver?.name ?? "",
    };
  });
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

export interface TrustStats {
  verifiedCaregivers: number;
  completedVisits: number;
  averageRating: number | null;
  reviewCount: number;
}

/** Real numbers for the home page; zeros when the database is unreachable. */
export async function getTrustStats(): Promise<TrustStats> {
  try {
    await connectDB();
    const [verifiedCaregivers, completedVisits, rating] = await Promise.all([
      CaregiverProfile.countDocuments({ verified: true, isActive: true }),
      Booking.countDocuments({ status: "Completed" }),
      Review.aggregate<{ avg: number; n: number }>([
        { $match: { isHidden: { $ne: true } } },
        { $group: { _id: null, avg: { $avg: "$rating" }, n: { $sum: 1 } } },
      ]),
    ]);
    return {
      verifiedCaregivers,
      completedVisits,
      averageRating: rating[0] ? Math.round(rating[0].avg * 10) / 10 : null,
      reviewCount: rating[0]?.n ?? 0,
    };
  } catch {
    return { verifiedCaregivers: 0, completedVisits: 0, averageRating: null, reviewCount: 0 };
  }
}

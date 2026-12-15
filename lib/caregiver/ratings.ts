import connectDB from "@/lib/mongodb";
import CaregiverProfile from "@/models/CaregiverProfile";
import Review from "@/models/Review";

/** Recompute a caregiver profile's public rating from visible reviews. */
export async function recomputeCaregiverRating(userId: string | null | undefined) {
  if (!userId) return;
  await connectDB();
  const reviews = await Review.find({
    caregiverId: userId,
    isHidden: { $ne: true },
  })
    .select("rating")
    .lean();
  const reviewCount = reviews.length;
  const ratingAvg = reviewCount
    ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 10) / 10
    : 0;
  await CaregiverProfile.findOneAndUpdate(
    { userId },
    { $set: { ratingAvg, reviewCount } },
  );
}

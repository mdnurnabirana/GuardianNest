import type { FeaturedCaregiver } from "@/lib/constants/caregivers";
import { listPublicCaregivers } from "@/lib/caregivers/public";
import connectDB from "@/lib/mongodb";
import type { BookingItem, BookingUserRef, UserProfile } from "@/lib/types";
import Booking from "@/models/Booking";
import Review from "@/models/Review";
import User from "@/models/User";

export type CustomerBooking = Omit<BookingItem, "userId" | "caregiverId"> & {
  userId: string;
  caregiverId?: BookingUserRef | null;
};

export interface CustomerReviewRow {
  _id: string;
  rating: number;
  comment: string;
  isHidden: boolean;
  createdAt: string;
  bookingId?: { _id?: string; serviceName?: string };
}

function toPlain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function getCustomerBookings(userId: string): Promise<CustomerBooking[]> {
  await connectDB();
  const bookings = await Booking.find({ userId })
    .populate("caregiverId", "name email")
    .sort({ createdAt: -1 })
    .lean();
  return toPlain<CustomerBooking[]>(bookings);
}

export async function getCustomerProfile(userId: string): Promise<UserProfile | null> {
  await connectDB();
  const user = await User.findById(userId).select("-password").lean();
  return user ? toPlain<UserProfile>(user) : null;
}

export async function getFavouriteCaregivers(userId: string): Promise<FeaturedCaregiver[]> {
  await connectDB();
  const user = await User.findById(userId).select("favouriteCaregiverIds").lean();
  const ids = new Set(user?.favouriteCaregiverIds ?? []);
  return (await listPublicCaregivers()).filter((c) => ids.has(c.id));
}

export async function getFavouriteIds(userId: string): Promise<string[]> {
  const favourites = await getFavouriteCaregivers(userId);
  return favourites.map((c) => c.id);
}

export async function getMyReviews(userId: string): Promise<CustomerReviewRow[]> {
  await connectDB();
  const reviews = await Review.find({ customerId: userId })
    .populate("bookingId", "serviceName")
    .sort({ createdAt: -1 })
    .lean();
  return toPlain<CustomerReviewRow[]>(reviews);
}

export async function getReviewedBookingIds(userId: string): Promise<string[]> {
  await connectDB();
  const reviews = await Review.find({ customerId: userId }).select("bookingId").lean();
  return reviews.map((r) => String(r.bookingId));
}

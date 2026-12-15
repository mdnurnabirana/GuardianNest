import { bucketPaidByMonth } from "@/lib/admin/data";
import connectDB from "@/lib/mongodb";
import type { BookingItem, BookingUserRef, UserProfile } from "@/lib/types";
import Booking from "@/models/Booking";
import CaregiverProfile, { type ICaregiverProfile } from "@/models/CaregiverProfile";
import Review from "@/models/Review";
import User from "@/models/User";

export type CaregiverBooking = Omit<BookingItem, "userId" | "caregiverId"> & {
  userId: BookingUserRef;
  caregiverId?: string | null;
};

export interface CaregiverProfileWithUser extends Omit<ICaregiverProfile, "userId"> {
  _id: string;
  userId: BookingUserRef & { profileImage?: string | null; isActive?: boolean };
}

export interface CaregiverReviewRow {
  _id: string;
  rating: number;
  comment: string;
  isHidden: boolean;
  createdAt: string;
  customerId?: BookingUserRef;
  bookingId?: { _id?: string; serviceName?: string };
}

function toPlain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function getCaregiverBookings(userId: string): Promise<CaregiverBooking[]> {
  await connectDB();
  const bookings = await Booking.find({ caregiverId: userId })
    .populate("userId", "name email contact")
    .sort({ createdAt: -1 })
    .lean();
  return toPlain<CaregiverBooking[]>(bookings);
}

export async function getCaregiverProfile(
  userId: string,
): Promise<CaregiverProfileWithUser | null> {
  await connectDB();
  const profile = await CaregiverProfile.findOne({ userId })
    .populate("userId", "name email contact profileImage isActive")
    .lean();
  return profile ? toPlain<CaregiverProfileWithUser>(profile) : null;
}

export async function getCaregiverReviews(userId: string): Promise<CaregiverReviewRow[]> {
  await connectDB();
  const reviews = await Review.find({ caregiverId: userId })
    .populate("customerId", "name email")
    .populate("bookingId", "serviceName")
    .sort({ createdAt: -1 })
    .lean();
  return toPlain<CaregiverReviewRow[]>(reviews);
}

export async function getCaregiverEarnings(userId: string) {
  await connectDB();
  const paid = await Booking.find({ caregiverId: userId, paymentStatus: "Paid" })
    .select("totalCost paidAt createdAt")
    .lean();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const paidDate = (b: { paidAt?: Date | null; createdAt?: Date }) =>
    new Date(b.paidAt ?? b.createdAt ?? now);

  return {
    totalEarned: paid.reduce((sum, b) => sum + b.totalCost, 0),
    thisMonth: paid
      .filter((b) => paidDate(b) >= monthStart)
      .reduce((sum, b) => sum + b.totalCost, 0),
    paidCount: paid.length,
    byMonth: bucketPaidByMonth(paid, 6),
  };
}

export async function getCaregiverUser(userId: string) {
  await connectDB();
  const user = await User.findById(userId)
    .select("-password")
    .lean();
  return user ? toPlain<UserProfile>(user) : null;
}

import { revalidateTag } from "next/cache";
import connectDB from "@/lib/mongodb";
import type {
  BookingItem,
  BookingUserRef,
  ReviewItem,
  UserProfile,
} from "@/lib/types";
import { DEFAULT_SETTINGS, type SettingsInput } from "@/lib/validations/admin";
import Booking from "@/models/Booking";
import CaregiverProfile from "@/models/CaregiverProfile";
import Review from "@/models/Review";
import Setting from "@/models/Setting";
import User from "@/models/User";

export type AdminBooking = Omit<BookingItem, "userId" | "caregiverId"> & {
  userId: BookingUserRef;
  caregiverId?: BookingUserRef | null;
};

export interface AdminUserRow extends UserProfile {
  bookingsCount: number;
  totalSpent: number;
}

export interface AdminCaregiverRow {
  _id: string;
  userId: BookingUserRef & { isActive?: boolean };
  bio: string;
  services: string[];
  location: string;
  hourlyRate: number;
  experienceYears: number;
  languages: string[];
  verified: boolean;
  isActive: boolean;
  ratingAvg: number;
  reviewCount: number;
  bookingsCount: number;
}

export interface AdminReviewRow {
  _id: string;
  rating: number;
  comment: string;
  isHidden: boolean;
  createdAt: string;
  customerId?: BookingUserRef;
  bookingId?: { _id?: string; serviceName?: string };
}

export interface AdminStats {
  totalBookings: number;
  totalBookingsDelta: number | null;
  revenue: number;
  revenueDelta: number | null;
  activeCaregivers: number;
  newCustomers: number;
  newCustomersDelta: number | null;
  pendingBookings: number;
  revenueByMonth: Array<{ label: string; total: number; count: number }>;
  bookingsByStatus: Array<{ status: string; count: number }>;
  bookingsByService: Array<{ service: string; count: number }>;
  recentBookings: AdminBooking[];
  lowRatingReviews: AdminReviewRow[];
  recentReviews: AdminReviewRow[];
}

function toPlain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function bucketPaidByMonth(
  paidBookings: Array<{ totalCost: number; paidAt?: Date | null; createdAt?: Date }>,
  months = 6,
) {
  const now = new Date();
  const paidDate = (b: { paidAt?: Date | null; createdAt?: Date }) =>
    new Date(b.paidAt ?? b.createdAt ?? now);
  return Array.from({ length: months }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    const monthBookings = paidBookings.filter((b) => {
      const pd = paidDate(b);
      return pd.getFullYear() === d.getFullYear() && pd.getMonth() === d.getMonth();
    });
    return {
      label: d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
      total: monthBookings.reduce((sum, b) => sum + b.totalCost, 0),
      count: monthBookings.length,
    };
  });
}

function deltaPercent(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 100);
}

const DAY = 24 * 60 * 60 * 1000;

export async function getAdminStats(): Promise<AdminStats> {
  await connectDB();
  const now = new Date();
  const start30 = new Date(now.getTime() - 30 * DAY);
  const start60 = new Date(now.getTime() - 60 * DAY);

  const [statusAgg, serviceAgg, totalBookings, bookingsPrev, paidBookings, activeCaregivers, newCustomers, newCustomersPrev, pendingBookings, recentBookings, lowRatingReviews, recentReviews] =
    await Promise.all([
      Booking.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Booking.aggregate([
        { $group: { _id: "$serviceName", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
      Booking.countDocuments(),
      Booking.countDocuments({ createdAt: { $gte: start60, $lt: start30 } }),
      Booking.find({ paymentStatus: "Paid" }).select("totalCost paidAt createdAt").lean(),
      CaregiverProfile.countDocuments({ isActive: true }),
      User.countDocuments({
        role: { $in: ["customer", "user"] },
        createdAt: { $gte: start30 },
      }),
      User.countDocuments({
        role: { $in: ["customer", "user"] },
        createdAt: { $gte: start60, $lt: start30 },
      }),
      Booking.countDocuments({ status: "Pending" }),
      Booking.find({})
        .populate("userId", "name email contact")
        .populate("caregiverId", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Review.find({ rating: { $lte: 2 } })
        .populate("customerId", "name email")
        .populate("bookingId", "serviceName")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Review.find({})
        .populate("customerId", "name email")
        .populate("bookingId", "serviceName")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

  const revenue = paidBookings.reduce((sum, b) => sum + b.totalCost, 0);
  const paidDate = (b: { paidAt?: Date | null; createdAt?: Date }) =>
    new Date(b.paidAt ?? b.createdAt ?? now);
  const revenue30 = paidBookings
    .filter((b) => paidDate(b) >= start30)
    .reduce((sum, b) => sum + b.totalCost, 0);
  const revenuePrev = paidBookings
    .filter((b) => paidDate(b) >= start60 && paidDate(b) < start30)
    .reduce((sum, b) => sum + b.totalCost, 0);

  const revenueByMonth = bucketPaidByMonth(paidBookings, 6);

  return toPlain<AdminStats>({
    totalBookings,
    totalBookingsDelta: deltaPercent(totalBookings - bookingsPrev, bookingsPrev),
    revenue,
    revenueDelta: deltaPercent(revenue30, revenuePrev),
    activeCaregivers,
    newCustomers,
    newCustomersDelta: deltaPercent(newCustomers, newCustomersPrev),
    pendingBookings,
    revenueByMonth,
    bookingsByStatus: statusAgg.map((r: { _id: string; count: number }) => ({ status: r._id, count: r.count })),
    bookingsByService: serviceAgg.map((r: { _id: string; count: number }) => ({ service: r._id, count: r.count })),
    recentBookings,
    lowRatingReviews,
    recentReviews,
  });
}

export async function listAdminBookings(): Promise<AdminBooking[]> {
  await connectDB();
  const bookings = await Booking.find({})
    .populate("userId", "name email contact")
    .populate("caregiverId", "name email")
    .sort({ createdAt: -1 })
    .lean();
  return toPlain<AdminBooking[]>(bookings);
}

export async function listAdminUsers(role: "customer" | "caregiver"): Promise<AdminUserRow[]> {
  await connectDB();
  const roles = role === "customer" ? ["customer", "user"] : ["caregiver"];
  const users = await User.find({ role: { $in: roles } })
    .select("-password")
    .sort({ createdAt: -1 })
    .lean();

  const rows = await Promise.all(
    users.map(async (user) => {
      const bookingsCount = await Booking.countDocuments({ userId: user._id });
      const paid = await Booking.find({ userId: user._id, paymentStatus: "Paid" })
        .select("totalCost")
        .lean();
      return {
        ...user,
        bookingsCount,
        totalSpent: paid.reduce((sum, b) => sum + b.totalCost, 0),
      };
    }),
  );
  return toPlain<AdminUserRow[]>(rows);
}

export async function listAdminCaregivers(): Promise<AdminCaregiverRow[]> {
  await connectDB();
  const profiles = await CaregiverProfile.find({})
    .populate("userId", "name email contact isActive")
    .sort({ createdAt: -1 })
    .lean();

  const rows = await Promise.all(
    profiles.map(async (profile) => ({
      ...profile,
      bookingsCount: await Booking.countDocuments({ caregiverId: profile.userId }),
    })),
  );
  return toPlain<AdminCaregiverRow[]>(rows);
}

export async function listAdminReviews(rating?: string): Promise<AdminReviewRow[]> {
  await connectDB();
  const filter: Record<string, unknown> = {};
  const parsed = rating ? Number(rating) : NaN;
  if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 5) {
    filter.rating = parsed;
  }
  const reviews = await Review.find(filter)
    .populate("customerId", "name email")
    .populate("bookingId", "serviceName")
    .sort({ createdAt: -1 })
    .lean();
  return toPlain<AdminReviewRow[]>(reviews);
}

export async function listAdminPayments(): Promise<AdminBooking[]> {
  await connectDB();
  const bookings = await Booking.find({})
    .populate("userId", "name email")
    .sort({ paidAt: -1, createdAt: -1 })
    .lean();
  return toPlain<AdminBooking[]>(bookings);
}

export async function getAdminSettings(): Promise<SettingsInput> {
  await connectDB();
  const docs = await Setting.find({
    key: { $in: Object.keys(DEFAULT_SETTINGS) },
  }).lean();
  const map = new Map(docs.map((d) => [d.key, d.value]));
  return {
    platformName: String(map.get("platformName") ?? DEFAULT_SETTINGS.platformName),
    supportEmail: String(map.get("supportEmail") ?? DEFAULT_SETTINGS.supportEmail),
    supportPhone: String(map.get("supportPhone") ?? DEFAULT_SETTINGS.supportPhone),
    bookingFeePercent: Number(
      map.get("bookingFeePercent") ?? DEFAULT_SETTINGS.bookingFeePercent,
    ),
    bookingsEnabled: Boolean(
      map.get("bookingsEnabled") ?? DEFAULT_SETTINGS.bookingsEnabled,
    ),
  };
}

export async function saveAdminSettings(input: SettingsInput): Promise<void> {
  await connectDB();
  await Promise.all(
    Object.entries(input).map(([key, value]) =>
      Setting.findOneAndUpdate(
        { key },
        { key, value },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      ),
    ),
  );
  revalidateTag("support", { expire: 0 });
}

/** Booking-creation gate (used by POST /api/bookings). */
export async function areBookingsEnabled(): Promise<boolean> {
  await connectDB();
  const doc = await Setting.findOne({ key: "bookingsEnabled" }).lean();
  return doc ? Boolean(doc.value) : DEFAULT_SETTINGS.bookingsEnabled;
}

export type { ReviewItem };

export interface ServiceItem {
  _id?: string;
  service_id: string;
  name: string;
  description: string;
  shortDescription: string;
  features: string[];
  chargePerHour: number;
  chargePerDay: number;
  image?: string;
  imageUrl?: string;
  category: string;
  isActive: boolean;
}

export interface BookingLocation {
  division: string;
  district: string;
  city: string;
  area: string;
  address: string;
}

export interface BookingUserRef {
  _id?: string;
  name?: string;
  email?: string;
  contact?: string;
}

export interface BookingItem {
  _id: string;
  userId: string | BookingUserRef;
  serviceId: string;
  serviceName: string;
  duration: {
    value: number;
    unit: string;
  };
  location: BookingLocation;
  totalCost: number;
  status: string;
  paymentStatus: string;
  paymentIntentId?: string | null;
  stripeSessionId?: string | null;
  moneybagTransactionId?: string | null;
  paidAt?: string | null;
  cancelReason?: string | null;
  scheduledDate?: string | null;
  careNotes?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface LocationEntry {
  region: string;
  district: string;
  city: string;
  covered_area: string[];
  status: string;
  flowchart?: string;
  longitude?: number;
  latitude?: number;
}

export interface ReviewItem {
  id: string;
  userName: string;
  rating: number;
  review: string;
  serviceType: string;
  photoURL: string;
  date: string;
}

export interface UserProfile {
  _id: string;
  nidNo?: string;
  name: string;
  email: string;
  contact?: string;
  role: string;
  profileImage?: string | null;
  isActive?: boolean;
  favouriteCaregiverIds?: string[];
  notificationPrefs?: {
    emailBookings?: boolean;
    emailPromotions?: boolean;
  };
  createdAt?: string;
}

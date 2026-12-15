import {
  CalendarCheck,
  CalendarDays,
  CreditCard,
  Heart,
  HeartHandshake,
  LayoutDashboard,
  Settings,
  Star,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { AppRole } from "@/lib/roles";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** placeholder count slot — wired with real data in Steps 08–10 */
  badge?: string;
}

export const ROLE_LABELS: Record<AppRole, string> = {
  customer: "Customer",
  caregiver: "Caregiver",
  admin: "Administrator",
};

/**
 * Single source of truth for dashboard navigation (all three roles).
 * Hrefs are the final /dashboard/* routes; pages land in Steps 08–10.
 */
export const ROLE_NAV: Record<AppRole, NavItem[]> = {
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Bookings", href: "/dashboard/admin/bookings", icon: CalendarCheck },
    { label: "Caregivers", href: "/dashboard/admin/caregivers", icon: HeartHandshake },
    { label: "Customers", href: "/dashboard/admin/customers", icon: Users },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    { label: "Settings", href: "/dashboard/admin/settings", icon: Settings },
  ],
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { label: "My Bookings", href: "/dashboard/customer/bookings", icon: CalendarCheck },
    { label: "Favourites", href: "/dashboard/customer/favourites", icon: Heart },
    { label: "Reviews", href: "/dashboard/customer/reviews", icon: Star },
    { label: "Settings", href: "/dashboard/customer/settings", icon: Settings },
  ],
  caregiver: [
    { label: "Overview", href: "/dashboard/caregiver", icon: LayoutDashboard },
    { label: "Booking Requests", href: "/dashboard/caregiver/requests", icon: CalendarCheck },
    { label: "Schedule", href: "/dashboard/caregiver/schedule", icon: CalendarDays },
    { label: "Earnings", href: "/dashboard/caregiver/earnings", icon: Wallet },
    { label: "Reviews", href: "/dashboard/caregiver/reviews", icon: Star },
    { label: "My Profile", href: "/dashboard/caregiver/profile", icon: UserRound },
    { label: "Settings", href: "/dashboard/caregiver/settings", icon: Settings },
  ],
};

/** Longest-prefix match so hub pages (/dashboard/admin) don't shadow children. */
export function activeNavItem(role: AppRole, pathname: string): NavItem | undefined {
  const items = ROLE_NAV[role];
  return [...items]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (item) =>
        pathname === item.href || pathname.startsWith(`${item.href}/`),
    );
}

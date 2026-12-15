import { redirect } from "next/navigation";

/** Legacy route — the admin bookings UI now lives in the dashboard shell. */
export default function LegacyAdminBookingsPage() {
  redirect("/dashboard/admin/bookings");
}

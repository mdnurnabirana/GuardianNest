import { redirect } from "next/navigation";

/** Legacy route — customer bookings now live in the dashboard shell. */
export default function LegacyMyBookingsPage() {
  redirect("/dashboard/customer/bookings");
}

import { redirect } from "next/navigation";

/** Legacy route — profile & settings now live in the dashboard shell. */
export default function LegacyProfilePage() {
  redirect("/dashboard/customer/settings");
}

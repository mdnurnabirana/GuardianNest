export type AppRole = "customer" | "caregiver" | "admin";

/** Legacy accounts store role "user" — that means customer. */
export function normalizeRole(role?: string | null): AppRole {
  if (role === "admin" || role === "caregiver") return role;
  return "customer";
}

export function roleHomePath(role?: string | null): string {
  switch (normalizeRole(role)) {
    case "admin":
      return "/admin/bookings";
    case "caregiver":
      return "/dashboard/caregiver";
    default:
      return "/my-bookings";
  }
}

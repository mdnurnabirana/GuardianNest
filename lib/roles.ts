export type AppRole = "customer" | "caregiver" | "admin";

/** Legacy accounts store role "user" — that means customer. */
export function normalizeRole(role?: string | null): AppRole {
  if (role === "admin" || role === "caregiver") return role;
  return "customer";
}

export function roleHomePath(role?: string | null): string {
  switch (normalizeRole(role)) {
    case "admin":
      return "/dashboard/admin";
    case "caregiver":
      return "/dashboard/caregiver";
    default:
      return "/dashboard/customer";
  }
}

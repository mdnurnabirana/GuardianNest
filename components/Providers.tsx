import type { ReactNode } from "react";

/**
 * Root providers (Step 13): intentionally thin so public pages ship no
 * session/toast/motion payloads. SessionProvider lives in DashboardShell
 * (profile-form update), Sonner mounts per surface, TooltipProvider in
 * the dashboard shell + showcase demo.
 */
export default function Providers({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

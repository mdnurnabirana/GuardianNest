import { Phone } from "lucide-react";
import { AuthControls } from "@/components/layout/AuthControls";
import { HeaderFrame } from "@/components/layout/HeaderFrame";
import { Logo } from "@/components/layout/Logo";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { NavLinks } from "@/components/layout/NavLinks";
import ThemeToggle from "@/components/ThemeToggle";
import { auth } from "@/lib/auth";
import { getSupport } from "@/lib/support";

/**
 * Server-rendered site header (Step 13): session comes from the server
 * session, so public pages no longer hydrate next-auth/react's
 * SessionProvider just to show Login vs Dashboard.
 */
export async function SiteHeader() {
  const session = await auth();
  const userRole = session?.user?.role ?? null;
  const support = await getSupport();

  return (
    <HeaderFrame>
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Logo compactOnMobile />

        <NavLinks />

        <div className="flex items-center gap-1.5 sm:gap-2">
          <a
            href={support.phoneHref}
            className="mr-1 hidden items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-primary xl:flex"
          >
            <Phone className="size-4" />
            {support.phone}
          </a>

          <ThemeToggle />

          <AuthControls userRole={userRole} />
          <MobileMenu userRole={userRole} />
        </div>
      </div>
    </HeaderFrame>
  );
}

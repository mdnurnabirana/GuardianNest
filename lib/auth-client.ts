/**
 * Sign out without next-auth/react's SessionProvider machinery —
 * plain CSRF + POST, then a hard navigation home.
 * Keeps next-auth/react out of public-page bundles (Step 13).
 */
export async function signOutToHome() {
  try {
    const csrfRes = await fetch("/api/auth/csrf");
    const { csrfToken } = await csrfRes.json();
    const body = new URLSearchParams({
      csrfToken,
      callbackUrl: `${window.location.origin}/`,
      json: "true",
    });
    await fetch("/api/auth/signout", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
  } catch {
    // Still redirect home — stale cookie is handled by the server on next visit.
  }
  window.location.href = "/";
}

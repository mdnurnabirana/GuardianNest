/**
 * Only same-origin relative paths are allowed as post-login destinations.
 * Rejects absolute URLs, protocol-relative (//host) and backslash tricks.
 */
export function safeCallbackUrl(raw: string | null | undefined): string | null {
  if (!raw) return null
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return null
  return raw
}

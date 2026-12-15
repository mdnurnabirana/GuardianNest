/**
 * Tiny in-memory sliding-window limiter for credential attempts.
 * Per-instance only (serverless instances do not share it): a speed bump
 * against online guessing, not a replacement for edge/WAF limits.
 */
const hits = new Map<string, number[]>()

export function isRateLimited(key: string, max = 8, windowMs = 10 * 60_000): boolean {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k)
  }
  return recent.length > max
}

export function clearRateLimit(key: string) {
  hits.delete(key)
}

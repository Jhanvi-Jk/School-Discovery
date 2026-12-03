import type { NextRequest } from "next/server";

// Best-effort limit for public form endpoints (contact, enquiry, alerts, bug report, claims).
// Each of these stores a row and emails the admin, so an unthrottled script could flood
// both. Counts are kept per server instance, which is enough to stop simple floods; a
// shared store (e.g. Vercel KV / Upstash) would make the limit global.
const hits = new Map<string, number[]>();

export function clientIp(req: NextRequest): string {
  return req.headers.get("x-real-ip")
    || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || "unknown";
}

/** true when this caller is over `limit` requests in `windowMs` for this bucket */
export function isRateLimited(req: NextRequest, bucket: string, limit = 5, windowMs = 10 * 60 * 1000): boolean {
  const key = `${bucket}:${clientIp(req)}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    // Drop the oldest entries so memory stays bounded
    for (const k of [...hits.keys()].slice(0, 1000)) hits.delete(k);
  }
  return recent.length > limit;
}

export const TOO_MANY = { success: false, error: "Too many requests. Please wait a few minutes and try again." };

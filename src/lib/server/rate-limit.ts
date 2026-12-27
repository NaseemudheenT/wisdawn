/**
 * A small abuse guard for routes that cost money (the AI routes): a sliding window of requests per visitor per
 * route, kept in this server instance's memory. Best effort (each serverless instance counts on its own), and the
 * visitor's address is only used as a key here: it is never logged or stored anywhere else.
 */
const hits = new Map<string, number[]>();

function visitor(req: Request) {
  return (req.headers.get("x-forwarded-for")?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "anon").trim() || "anon";
}

export function rateLimit(req: Request, route: string, limit: number, windowMs = 60_000): { ok: true } | { ok: false; retryAfter: number } {
  const now = Date.now();
  const key = `${route}:${visitor(req)}`;
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    hits.set(key, list);
    return { ok: false, retryAfter: Math.max(1, Math.ceil((windowMs - (now - list[0])) / 1000)) };
  }
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > windowMs) hits.delete(k);
  return { ok: true };
}

export const tooMany = (retryAfter: number) =>
  Response.json({ error: "too-many-requests" }, { status: 429, headers: { "retry-after": String(retryAfter), "cache-control": "no-store" } });

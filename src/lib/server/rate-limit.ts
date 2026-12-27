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

/**
 * The full guard for the AI routes, in the order a request meets it:
 * 1. Only Wisdawn's own pages may call them (a browser on another site sends its own Origin and is turned away).
 * 2. The request must be small enough (checked from Content-Length, before the body is read).
 * 3. Per visitor: a limit per minute and a limit per day.
 * 4. A safety budget for the whole server instance per hour (AI_HOURLY_BUDGET, default 2400 calls), so a flood can
 *    never run up a large bill.
 * Every refusal is counted (never with the visitor's address) for the owner's AI panel.
 */
type Refusal = "origin" | "size" | "minute" | "day" | "budget";
const refused: Record<Refusal, number> = { origin: 0, size: 0, minute: 0, day: 0, budget: 0 };
let served = 0;
let budgetHour = 0;
let budgetUsed = 0;
const since = new Date().toISOString();

export function guardStats() {
  return { since, served, refused: { ...refused } };
}

function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin GETs and server-to-server calls carry none; the limits still apply
  try {
    const o = new URL(origin).host;
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? new URL(req.url).host;
    return o === host || /^localhost(:\d+)?$|^127\.0\.0\.1(:\d+)?$/.test(o);
  } catch {
    return false;
  }
}

export function guardAI(req: Request, route: string, opts: { perMinute: number; perDay: number; maxBytes: number }): Response | null {
  const deny = (why: Refusal, res: Response) => {
    refused[why]++;
    return res;
  };
  if (!sameSite(req)) return deny("origin", Response.json({ error: "forbidden" }, { status: 403, headers: { "cache-control": "no-store" } }));
  const size = Number(req.headers.get("content-length") ?? 0);
  if (size > opts.maxBytes) return deny("size", Response.json({ error: "too-large" }, { status: 413, headers: { "cache-control": "no-store" } }));
  const minute = rateLimit(req, route, opts.perMinute);
  if (!minute.ok) return deny("minute", tooMany(minute.retryAfter));
  const day = rateLimit(req, `${route}:day`, opts.perDay, 86_400_000);
  if (!day.ok) return deny("day", tooMany(day.retryAfter));
  const hour = Math.floor(Date.now() / 3_600_000);
  if (hour !== budgetHour) {
    budgetHour = hour;
    budgetUsed = 0;
  }
  const budget = Number(process.env.AI_HOURLY_BUDGET) || 2400;
  if (budgetUsed >= budget) return deny("budget", Response.json({ error: "busy" }, { status: 503, headers: { "retry-after": "300", "cache-control": "no-store" } }));
  budgetUsed++;
  served++;
  return null;
}

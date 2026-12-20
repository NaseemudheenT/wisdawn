/**
 * School and university updates: the latest notices, news and announcements from the learner's own school's or
 * university's public website, for Campus and its notifications.
 *
 * GET /api/institution/news?url=<the institution's website>
 *
 * How it reads a site: first the site's own news feed (RSS or Atom, found from the home page's <link
 * rel="alternate">, or at /feed and /rss), then, when there is no feed, the links on the home page whose words
 * are about notices, circulars, exams, results, admissions, holidays, timetables or events.
 *
 * Safety: only public http(s) websites. The address and every redirect are checked, and addresses that resolve to
 * private, loopback or link-local networks are refused, so this can't be used to reach inside any network. Pages
 * are read with a short timeout and a size limit, and nothing is stored on the server.
 */
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { feedLinks, noticeLinks, parseFeed } from "@/lib/notice-parse";

const UA = "Wisdawn/1.0 (school updates for the learner; https://wisdawn-mu.vercel.app)";
const MAX = 1_500_000;

function privateAddress(ip: string) {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return privateAddress(v.slice(7));
  return v === "::1" || v === "::" || /^f[cd]/.test(v) || v.startsWith("fe80") || v.startsWith("ff");
}

async function safeUrl(raw: string): Promise<URL | null> {
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) return null;
  if (u.port && u.port !== "80" && u.port !== "443") return null;
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (!host.includes(".") || /(^|\.)(localhost|local|internal|lan|home|corp)$/i.test(host)) return null;
  if (isIP(host)) return privateAddress(host) ? null : u;
  try {
    const all = await lookup(host, { all: true });
    if (!all.length || all.some((a) => privateAddress(a.address))) return null;
  } catch {
    return null;
  }
  return u;
}

/** Fetch a public page, following up to 3 redirects, each checked again. */
async function get(start: URL, accept: string): Promise<{ url: URL; type: string; body: string } | null> {
  let url = start;
  for (let hop = 0; hop < 4; hop++) {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 5000);
    try {
      const r = await fetch(url, { redirect: "manual", signal: ac.signal, headers: { "user-agent": UA, accept }, cache: "no-store" });
      if (r.status >= 300 && r.status < 400) {
        const next = r.headers.get("location");
        const safe = next ? await safeUrl(new URL(next, url).toString()) : null;
        if (!safe) return null;
        url = safe;
        continue;
      }
      if (!r.ok || !r.body) return null;
      const reader = r.body.getReader();
      const chunks: Uint8Array[] = [];
      let size = 0;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > MAX) {
          await reader.cancel();
          break;
        }
        chunks.push(value);
      }
      const buf = new Uint8Array(size > MAX ? MAX : size);
      let o = 0;
      for (const c of chunks) {
        buf.set(c.subarray(0, Math.max(0, buf.length - o)), o);
        o += c.length;
        if (o >= buf.length) break;
      }
      return { url, type: r.headers.get("content-type") ?? "", body: new TextDecoder().decode(buf) };
    } catch {
      return null;
    } finally {
      clearTimeout(t);
    }
  }
  return null;
}

export async function GET(req: Request) {
  const raw = (new URL(req.url).searchParams.get("url") ?? "").slice(0, 300).trim();
  const site = raw ? await safeUrl(raw) : null;
  if (!site) return Response.json({ ok: false, reason: "That isn't a public website address." }, { status: 400 });
  const home = await get(site, "text/html,application/xhtml+xml");
  if (!home) return Response.json({ ok: false, reason: "The website didn't answer. It may be down or block automatic readers." });

  // 1. A news feed the site offers: the ones its home page names, then the usual addresses, read side by side.
  const candidates = [...new Set([...feedLinks(home.body, home.url), ...["/feed", "/rss", "/rss.xml", "/feed.xml"].map((p) => new URL(p, home.url))].map((u) => u.toString()))].slice(0, 6);
  const feeds = await Promise.all(
    candidates.map(async (c) => {
      const safe = await safeUrl(c);
      const feed = safe ? await get(safe, "application/rss+xml,application/atom+xml,application/xml,text/xml") : null;
      return feed && /<(rss|feed)\b/i.test(feed.body.slice(0, 5000)) ? parseFeed(feed.body, feed.url) : [];
    }),
  );
  // Some sites' feeds are machine lists ("Research Areas 8953", "Research Areas 8952"): those don't count as news.
  const useful = (f: { title: string }[]) => f.length > 0 && new Set(f.map((i) => i.title.replace(/[\s#-]*\d+$/, "").toLowerCase())).size > f.length / 3;
  const fromFeed = feeds.find(useful);
  if (fromFeed)
    return Response.json({ ok: true, site: home.url.origin, source: "feed", items: fromFeed }, { headers: { "cache-control": "public, s-maxage=1800, stale-while-revalidate=3600" } });
  // 2. Notice-like links on the home page (or, if it has none, whatever feed the site has).
  const page = noticeLinks(home.body, home.url);
  const items = page.length ? page : (feeds.find((f) => f.length) ?? []);
  return Response.json(
    { ok: true, site: home.url.origin, source: "page", items },
    { headers: { "cache-control": "public, s-maxage=1800, stale-while-revalidate=3600" } },
  );
}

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

type Item = { title: string; link: string; date?: string };
const UA = "Wisdawn/1.0 (school updates for the learner; https://wisdawn-mu.vercel.app)";
const MAX = 1_500_000;
const WORDS = /(notice|circular|announce|news|exam|result|admission|holiday|time\s?table|schedule|event|calendar|update|notification|syllabus|fee|scholarship|placement|convocation|semester|admit card|hall ticket|vacation|meeting)/i;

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
    const t = setTimeout(() => ac.abort(), 7000);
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

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();

function parseFeed(xml: string, base: URL): Item[] {
  const out: Item[] = [];
  const blocks = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) ?? [];
  for (const b of blocks.slice(0, 20)) {
    const title = decode(b.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    let link = b.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i)?.[1] ?? decode(b.match(/<link[^>]*>([\s\S]*?)<\/link>/i)?.[1] ?? "");
    const date = decode(b.match(/<(pubDate|published|updated|dc:date)[^>]*>([\s\S]*?)<\/\1>/i)?.[2] ?? "");
    try {
      link = new URL(link, base).toString();
    } catch {
      continue;
    }
    if (title && /^https?:/.test(link)) out.push({ title: title.slice(0, 200), link, date: date && !Number.isNaN(Date.parse(date)) ? new Date(date).toISOString() : undefined });
  }
  return out;
}

function feedLinks(html: string, base: URL): URL[] {
  const out: URL[] = [];
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    if (!/rel=["']?alternate/i.test(tag) || !/application\/(rss|atom)\+xml/i.test(tag)) continue;
    const href = tag.match(/href=["']([^"']+)["']/i)?.[1];
    if (!href) continue;
    try {
      out.push(new URL(href, base));
    } catch {}
  }
  return out;
}

function noticeLinks(html: string, base: URL): Item[] {
  const seen = new Set<string>();
  const out: Item[] = [];
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const text = decode(m[2]);
    if (text.length < 8 || text.length > 200 || !WORDS.test(`${text} ${m[1]}`)) continue;
    let link: URL;
    try {
      link = new URL(m[1], base);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(link.protocol) || link.hostname.replace(/^www\./, "") !== base.hostname.replace(/^www\./, "")) continue;
    const key = `${text.toLowerCase()}|${link.pathname}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ title: text, link: link.toString() });
    if (out.length >= 15) break;
  }
  return out;
}

export async function GET(req: Request) {
  const raw = (new URL(req.url).searchParams.get("url") ?? "").slice(0, 300).trim();
  const site = raw ? await safeUrl(raw) : null;
  if (!site) return Response.json({ ok: false, reason: "That isn't a public website address." }, { status: 400 });
  const home = await get(site, "text/html,application/xhtml+xml");
  if (!home) return Response.json({ ok: false, reason: "The website didn't answer. It may be down or block automatic readers." });

  // 1. A news feed the site offers.
  const tried = new Set<string>();
  for (const f of [...feedLinks(home.body, home.url), new URL("/feed", home.url), new URL("/rss", home.url)]) {
    const safe = await safeUrl(f.toString());
    if (!safe || tried.has(safe.toString())) continue;
    tried.add(safe.toString());
    const feed = await get(safe, "application/rss+xml,application/atom+xml,application/xml,text/xml");
    if (!feed || !/<(rss|feed)\b/i.test(feed.body.slice(0, 2000))) continue;
    const items = parseFeed(feed.body, feed.url);
    if (items.length)
      return Response.json({ ok: true, site: home.url.origin, source: "feed", items }, { headers: { "cache-control": "public, s-maxage=1800, stale-while-revalidate=3600" } });
  }
  // 2. Notice-like links on the home page.
  const items = noticeLinks(home.body, home.url);
  return Response.json(
    { ok: true, site: home.url.origin, source: "page", items },
    { headers: { "cache-control": "public, s-maxage=1800, stale-while-revalidate=3600" } },
  );
}

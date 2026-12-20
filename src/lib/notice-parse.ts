/**
 * Reading a school's or university's website for notices (used by /api/institution/news): RSS and Atom feeds,
 * the feed links a home page names, and notice-like links on the page itself.
 */
export type Item = { title: string; link: string; date?: string };
const WORDS = /(notice|circular|announce|news|exam|result|admission|holiday|time\s?table|schedule|event|calendar|update|notification|syllabus|fee|scholarship|placement|convocation|semester|admit card|hall ticket|vacation|meeting)/i;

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

export function parseFeed(xml: string, base: URL): Item[] {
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

export function feedLinks(html: string, base: URL): URL[] {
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

const NAV = /^(view|see|read|show|load|browse)\b.*\b(all|more)\b|^(more|home|menu|search|login|log in|sign in|sign up|subscribe|contact( us)?|about( us)?|listen|watch|skip)\b/i;

export function noticeLinks(html: string, base: URL): Item[] {
  const seen = new Set<string>();
  const out: (Item & { score: number })[] = [];
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const text = decode(m[2]);
    // A notice has a few words of its own: skip menus, "view all" links and the site's title.
    if (text.length < 12 || text.length > 200 || text.split(" ").length < 3 || / \| /.test(text) || NAV.test(text)) continue;
    if (!WORDS.test(`${text} ${m[1]}`) && !/\.pdf($|\?)|\/(\d{4})\/|-\d{2,}|\/(news|notice|circular|event|announcement)s?\//i.test(m[1])) continue;
    let link: URL;
    try {
      link = new URL(m[1], base);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(link.protocol) || link.hostname.replace(/^www\./, "") !== base.hostname.replace(/^www\./, "")) continue;
    if (link.pathname === "/" || link.pathname === base.pathname) continue;
    const key = `${text.toLowerCase()}|${link.pathname}`;
    if (seen.has(key)) continue;
    seen.add(key);
    // Real notices first: PDFs, dated links and article-like addresses.
    const score = (/\.pdf($|\?)/i.test(link.pathname) ? 3 : 0) + (/\/(19|20)\d{2}\/|\d{4}-\d{2}/.test(link.pathname) ? 2 : 0) + (/[a-z]+-[a-z]+-[a-z]+/i.test(link.pathname) ? 1 : 0) + (WORDS.test(text) ? 1 : 0);
    out.push({ title: text, link: link.toString(), score });
    if (out.length >= 40) break;
  }
  return out
    .sort((a, b) => b.score - a.score)
    .slice(0, 15)
    .map(({ title, link }) => ({ title, link }));
}


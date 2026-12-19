/**
 * New research for a subject, from arXiv's open API (the newest papers in a category). arXiv does not allow
 * browsers to call it directly, so Wisdawn fetches it here and caches the answer at the edge for an hour.
 */
const ALLOWED = /^[a-z-]+(\.[A-Za-z-]+)?$/;

export async function GET(req: Request) {
  const cat = new URL(req.url).searchParams.get("cat") ?? "";
  if (!ALLOWED.test(cat)) return Response.json({ items: [] }, { status: 400 });
  try {
    const r = await fetch(`https://export.arxiv.org/api/query?search_query=cat:${encodeURIComponent(cat)}*&sortBy=submittedDate&sortOrder=descending&max_results=5`, {
      headers: { "user-agent": "Wisdawn learning app" },
    });
    if (!r.ok) throw new Error(String(r.status));
    const xml = await r.text();
    const items = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => {
      const e = m[1];
      const pick = (tag: string) => (e.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))?.[1] ?? "").replace(/\s+/g, " ").trim();
      return { title: pick("title"), summary: pick("summary").slice(0, 260), link: pick("id"), date: pick("published").slice(0, 10) };
    });
    return Response.json({ items }, { headers: { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
  } catch {
    return Response.json({ items: [] }, { status: 502 });
  }
}

/**
 * General knowledge for Wis when the AI service is not connected: a short, sourced summary from Wikipedia for
 * "what is…", "who is…", "tell me about…" questions, in the learner's language when Wikipedia has it.
 *
 * GET /api/knowledge?q=<question or topic>&lang=<code>
 */

const UA = "Wisdawn/1.0 (learning app; https://wisdawn-mu.vercel.app)";

async function getJSON(url: string) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 4000);
  try {
    const r = await fetch(url, { headers: { "user-agent": UA, accept: "application/json" }, signal: ac.signal, next: { revalidate: 86400 } });
    return r.ok ? ((await r.json()) as unknown) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/** "who was the first person on the moon?" → "first person on the moon" */
function topicOf(q: string) {
  return q
    .replace(/[?!.]+$/g, "")
    .replace(/^(hey |hi |ok |okay )?(wis[,\s]+)?/i, "")
    .replace(/^(please |can you |could you |do you know |i want to know |tell me |explain |describe |define )+/i, "")
    .replace(/^(about |what is |what's |what are |who is |who's |who was |who were |where is |where's |when was |when did |why is |why do |why does |how does |how do |how is |meaning of |the meaning of )+/i, "")
    .replace(/^(a |an |the )/i, "")
    .trim();
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").slice(0, 200);
  const lang = /^[a-z]{2,3}$/.test(url.searchParams.get("lang") ?? "") ? (url.searchParams.get("lang") as string) : "en";
  const topic = topicOf(q);
  if (topic.length < 2) return Response.json({ found: false });
  for (const l of lang === "en" ? ["en"] : [lang, "en"]) {
    const s = (await getJSON(`https://${l}.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=1&srsearch=${encodeURIComponent(topic)}`)) as { query?: { search?: { title: string }[] } } | null;
    const title = s?.query?.search?.[0]?.title;
    if (!title) continue;
    const sum = (await getJSON(`https://${l}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`)) as { title?: string; extract?: string; type?: string; content_urls?: { desktop?: { page?: string } } } | null;
    if (!sum?.extract || sum.type === "disambiguation") continue;
    return Response.json(
      { found: true, title: sum.title ?? title, text: sum.extract, url: sum.content_urls?.desktop?.page ?? `https://${l}.wikipedia.org/wiki/${encodeURIComponent(title)}`, source: "Wikipedia", lang: l },
      { headers: { "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800" } },
    );
  }
  return Response.json({ found: false });
}

/**
 * Finds a real school, college or university by name, so setup can confirm where the learner studies.
 *
 * Sources (public, no key):
 * - Wikidata: schools, colleges and universities worldwide, in many languages and aliases, with country, city,
 *   official website and the year founded. Searched by name, then by fuzzy full-text search for misspellings.
 * - OpenStreetMap (Nominatim): local schools and colleges that Wikidata lacks, with the address.
 * - The open world universities list (Hipo, about 10,000 universities with their own websites), loaded once a day
 *   and searched here with spelling tolerance and acronyms.
 * Results are merged, deduplicated, ranked by how closely the name matches, and cached. Websites are only ever
 * the ones these sources publish; nothing is guessed. Anyone not listed can add their institution by hand.
 *
 * GET /api/institution?q=<name>&kind=school|university&country=<country name, optional>
 */

export type Institution = {
  id: string;
  name: string;
  kind: "school" | "college" | "university" | "institute";
  city?: string;
  region?: string;
  country?: string;
  website?: string;
  founded?: string;
  description?: string;
  source: "Wikidata" | "OpenStreetMap" | "Universities list";
  sourceUrl: string;
};

import { matchScore, norm } from "@/lib/institution-match";

const UA = "Wisdawn/1.0 (learning app; https://wisdawn-mu.vercel.app)";
const EDU = /universit|school|college|institut|academy|education|educational|kindergarten|seminary|vidyalaya|vidyalayam|vidyapeeth|madrasa|madrassa|lyc[eé]e|gymnasium|polytechnic|conservatoire|faculty|campus|escuela|colegio|instituto|universidad|universit[éà]|hochschule|kendriya|matriculation|cbse|icse|secondary|primary|high school|liceo|scuola|école|ecole|schule|okul|üniversite|universitas|sekolah|trường|大学|学校|학교|대학|школа|университет|جامعة|مدرسة|विद्यालय|महाविद्यालय|വിദ്യാലയം|பள்ளி/i;

async function getJSON(url: string, ms = 3500) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(url, { headers: { "user-agent": UA, accept: "application/json" }, signal: ac.signal, next: { revalidate: 86400 } });
    if (!r.ok) return null;
    return (await r.json()) as unknown;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

const kindOf = (text: string): Institution["kind"] => (/universit|universidad|hochschule/i.test(text) ? "university" : /college|polytechnic/i.test(text) ? "college" : /institut|academy|faculty/i.test(text) ? "institute" : "school");

type WdClaim = { mainsnak?: { datavalue?: { value?: unknown } } };
type WdEntity = { id: string; labels?: Record<string, { value: string }>; descriptions?: Record<string, { value: string }>; claims?: Record<string, WdClaim[]> };
const claimId = (e: WdEntity, p: string) => ((e.claims?.[p]?.[0]?.mainsnak?.datavalue?.value as { id?: string } | undefined)?.id ?? undefined);
const claimStr = (e: WdEntity, p: string) => {
  const v = e.claims?.[p]?.[0]?.mainsnak?.datavalue?.value;
  if (typeof v === "string") return v;
  const time = (v as { time?: string } | undefined)?.time;
  return time ? time.replace(/^\+?0*(\d{1,4}).*$/, "$1") : undefined;
};

async function wikidata(q: string, lang: string): Promise<Institution[]> {
  const found = (await getJSON(`https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&type=item&limit=25&language=${lang}&uselang=${lang}&search=${encodeURIComponent(q)}`)) as { search?: { id: string; description?: string; label?: string }[] } | null;
  let hits = (found?.search ?? []).filter((h) => EDU.test(`${h.description ?? ""} ${h.label ?? ""}`)).slice(0, 10);
  // Spelling mistakes: full-text search with each word allowed to be slightly off ("kendrya~ vidyalya~").
  if (hits.length < 4) {
    const fuzzy = q.split(/\s+/).filter(Boolean).slice(0, 6).map((w) => (w.length >= 4 ? `${w}~` : w)).join(" ");
    const more = (await getJSON(`https://www.wikidata.org/w/api.php?action=query&format=json&list=search&srnamespace=0&srlimit=20&srsearch=${encodeURIComponent(fuzzy)}`)) as { query?: { search?: { title: string; snippet?: string }[] } } | null;
    const ids = (more?.query?.search ?? []).map((x) => x.title).filter((t) => /^Q\d+$/.test(t) && !hits.some((h) => h.id === t));
    if (ids.length) {
      const brief = (await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels|descriptions&languages=${lang}|en&ids=${ids.slice(0, 20).join("|")}`)) as { entities?: Record<string, WdEntity> } | null;
      const extra = Object.values(brief?.entities ?? {})
        .map((e) => ({ id: e.id, label: e.labels?.[lang]?.value ?? e.labels?.en?.value, description: e.descriptions?.[lang]?.value ?? e.descriptions?.en?.value }))
        .filter((h) => EDU.test(`${h.description ?? ""} ${h.label ?? ""}`));
      hits = [...hits, ...extra].slice(0, 10);
    }
  }
  if (!hits.length) return [];
  const ents = (await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels|descriptions|claims&languages=${lang}|en&ids=${hits.map((h) => h.id).join("|")}`)) as { entities?: Record<string, WdEntity> } | null;
  const list = Object.values(ents?.entities ?? {});
  const placeIds = [...new Set(list.flatMap((e) => [claimId(e, "P131"), claimId(e, "P17")]).filter(Boolean) as string[])];
  const places = placeIds.length
    ? ((await getJSON(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels&languages=${lang}|en&ids=${placeIds.slice(0, 50).join("|")}`)) as { entities?: Record<string, WdEntity> } | null)
    : null;
  const label = (e?: WdEntity) => e?.labels?.[lang]?.value ?? e?.labels?.en?.value;
  return hits
    .map((h) => list.find((e) => e.id === h.id))
    .filter((e): e is WdEntity => Boolean(e))
    .map((e) => {
      const name = label(e) ?? e.id;
      const description = e.descriptions?.[lang]?.value ?? e.descriptions?.en?.value;
      const city = label(places?.entities?.[claimId(e, "P131") ?? ""]);
      const country = label(places?.entities?.[claimId(e, "P17") ?? ""]);
      return {
        id: `wd:${e.id}`,
        name,
        kind: kindOf(`${name} ${description ?? ""}`),
        city,
        country,
        website: claimStr(e, "P856"),
        founded: claimStr(e, "P571"),
        description,
        source: "Wikidata" as const,
        sourceUrl: `https://www.wikidata.org/wiki/${e.id}`,
      };
    });
}

type OsmPlace = { osm_type: string; osm_id: number; name?: string; display_name: string; type?: string; category?: string; class?: string; address?: Record<string, string>; extratags?: Record<string, string> };
async function osm(q: string, lang: string): Promise<Institution[]> {
  const list = (await getJSON(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&extratags=1&limit=10&accept-language=${lang}&q=${encodeURIComponent(q)}`)) as OsmPlace[] | null;
  return (list ?? [])
    .filter((p) => ["school", "college", "university", "kindergarten"].includes(p.type ?? "") || EDU.test(p.name ?? ""))
    .slice(0, 8)
    .map((p) => {
      const a = p.address ?? {};
      return {
        id: `osm:${p.osm_type}:${p.osm_id}`,
        name: p.name || p.display_name.split(",")[0],
        kind: p.type === "university" ? "university" : p.type === "college" ? "college" : kindOf(p.name ?? ""),
        city: a.city ?? a.town ?? a.village ?? a.suburb ?? a.county,
        region: a.state ?? a.region,
        country: a.country,
        website: p.extratags?.website ?? p.extratags?.["contact:website"],
        description: p.display_name,
        source: "OpenStreetMap" as const,
        sourceUrl: `https://www.openstreetmap.org/${p.osm_type}/${p.osm_id}`,
      };
    });
}

type Uni = { name: string; country: string; web_pages?: string[]; "state-province"?: string | null };
let uniCache: { at: number; list: (Uni & { n: string; words: string[]; acro: string })[] } | null = null;
async function universities() {
  if (uniCache && Date.now() - uniCache.at < 86_400_000) return uniCache.list;
  const raw = (await getJSON("https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json", 8000)) as Uni[] | null;
  if (!raw?.length) return uniCache?.list ?? [];
  const list = raw.map((u) => {
    const n = norm(u.name);
    const words = n.split(" ").filter(Boolean);
    const acro = words.filter((w) => !["of", "the", "and", "de", "la", "di", "du", "der", "des", "y", "e"].includes(w)).map((w) => w[0]).join("");
    return { ...u, n, words, acro };
  });
  uniCache = { at: Date.now(), list };
  return list;
}

async function hipo(q: string, country: string): Promise<Institution[]> {
  const list = await universities();
  const nq = norm(q);
  const acroQ = nq.replace(/\s/g, "");
  const scored = list
    .map((u) => ({ u, s: acroQ.length >= 2 && acroQ.length <= 6 && u.acro === acroQ ? 3.5 : matchScore(q, u.name) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s + (country ? Number(norm(b.u.country) === norm(country)) - Number(norm(a.u.country) === norm(country)) : 0) * 0.5)
    .slice(0, 10);
  return scored.map(({ u }) => ({
    id: `hipo:${u.name}:${u.country}`,
    name: u.name,
    kind: kindOf(u.name),
    region: u["state-province"] ?? undefined,
    country: u.country,
    website: u.web_pages?.[0],
    source: "Universities list" as const,
    sourceUrl: "https://github.com/Hipo/university-domains-list",
  }));
}


export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 120);
  const kind = url.searchParams.get("kind") === "school" ? "school" : "university";
  const country = (url.searchParams.get("country") ?? "").trim().slice(0, 60);
  const lang = /^[a-z]{2}$/.test(url.searchParams.get("lang") ?? "") ? (url.searchParams.get("lang") as string) : "en";
  if (q.length < 3) return Response.json({ results: [] });
  const withCountry = country && !norm(q).includes(norm(country)) ? `${q} ${country}` : q;
  const [a, b, c] = await Promise.all([wikidata(q, lang), osm(withCountry, lang), kind === "university" || q.length >= 4 ? hipo(q, country) : Promise.resolve([])]);
  const seen = new Set<string>();
  const results: Institution[] = [];
  // Wikidata first (richest), then the map, then the list; one entry per name and town.
  for (const r of [...a, ...b, ...c]) {
    const key = `${norm(r.name)}|${norm(r.city ?? r.country ?? "")}`;
    const nameOnly = norm(r.name);
    if (seen.has(key) || (r.source !== "OpenStreetMap" && [...seen].some((k) => k.startsWith(`${nameOnly}|`)))) continue;
    seen.add(key);
    results.push(r);
  }
  // Closest names first, then places in the learner's country when they told us.
  const rank = (r: Institution) => matchScore(q, r.name) + (country && norm(r.country ?? "") === norm(country) ? 1.2 : 0) + (r.source === "Wikidata" ? 0.2 : 0);
  results.sort((x, y) => rank(y) - rank(x));
  return Response.json({ results: results.slice(0, 12) }, { headers: { "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
}

/**
 * General knowledge for Wis when the AI service is not connected: a short, sourced summary from Wikipedia for
 * "what is…", "who is…", "tell me about…" questions, in the learner's language when Wikipedia has it.
 *
 * GET /api/knowledge?q=<question or topic>&lang=<code>
 */

import { lookupReference } from "@/lib/server/knowledge";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").slice(0, 200);
  const lang = /^[a-z]{2,3}$/.test(url.searchParams.get("lang") ?? "") ? (url.searchParams.get("lang") as string) : "en";
  const ref = await lookupReference(q, lang);
  if (!ref) return Response.json({ found: false });
  return Response.json(
    { found: true, title: ref.title, text: ref.text, url: ref.url, source: "Wikipedia", lang: ref.lang },
    { headers: { "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800" } },
  );
}

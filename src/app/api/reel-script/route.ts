/**
 * AI teacher reels: Wisdawn's Guide writes a short narrated explainer reel on any topic.
 * Written through Wisdawn's AI gateway (src/lib/server/ai); with no AI provider set up this answers 503 and the app
 * says so. Returns { title, subject, beats: [{ kind, text }...] } — the app plays it like its own reels.
 */
import { aiReady, generateAI } from "@/lib/server/ai";
import { audienceOf } from "@/lib/server/ai/audience";
import { guardAI } from "@/lib/server/rate-limit";

type Beat = { kind: "title" | "idea" | "example" | "world"; text: string; sub?: string };

const clean = (s: unknown, max: number) => (typeof s === "string" ? s.replace(/\s+/g, " ").trim().slice(0, max) : "");

export async function POST(req: Request) {
  if (!aiReady()) return Response.json({ error: "not-configured" }, { status: 503 });
  const blocked = guardAI(req, "reel", { perMinute: 8, perDay: 60, maxBytes: 8_000 });
  if (blocked) return blocked;
  let body: { topic?: string; ageGroup?: string; language?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  const topic = clean(body.topic, 120);
  if (topic.length < 2) return Response.json({ error: "bad-request" }, { status: 400 });
  const young = body.ageGroup === "Under 13";
  const language = clean(body.language, 30) || "English";
  const system = [
    "You are Wisdawn's AI teacher. Write a short explainer reel (about 60 seconds when read aloud) that teaches one practical idea well.",
    "Be accurate. Use widely accepted facts and round numbers; if something is uncertain or debated, say so plainly. Never invent statistics, quotes or sources.",
    "Teach by real life: one clear idea, a concrete everyday example, and where the person meets it in life or work.",
    young ? "The viewer is a child: keep it simple, friendly and age-appropriate." : "Write for a curious teenager or adult.",
    "If the topic is harmful, sexual, hateful or dangerous, reply with a reel about staying safe and asking a trusted adult instead.",
    `Write in ${language}.`,
    'Reply with JSON only, no other text: {"title": string (max 60 chars), "subject": string (one or two words), "beats": [{"kind": "idea" | "example" | "world", "text": string (max 180 chars)}] } with 4 to 6 beats.',
  ].join("\n");
  let text = "";
  try {
    text = (await generateAI({ feature: "reel", system, messages: [{ role: "user", content: `Topic: ${topic}` }], maxTokens: 1200, audience: audienceOf({ ageGroup: body.ageGroup }), signal: req.signal })).text;
  } catch {
    return Response.json({ error: "upstream" }, { status: 502 });
  }
  try {
    const j = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as { title?: string; subject?: string; beats?: { kind?: string; text?: string }[] };
    const beats: Beat[] = (j.beats ?? [])
      .map((b) => ({ kind: (["idea", "example", "world"].includes(String(b.kind)) ? b.kind : "idea") as Beat["kind"], text: clean(b.text, 220) }))
      .filter((b) => b.text)
      .slice(0, 6);
    const title = clean(j.title, 70) || topic;
    if (beats.length < 2) throw new Error("too short");
    return Response.json({ title, subject: clean(j.subject, 30) || "Knowledge", beats: [{ kind: "title", text: title, sub: "Made by Wis" }, ...beats] });
  } catch {
    return Response.json({ error: "unreadable" }, { status: 502 });
  }
}

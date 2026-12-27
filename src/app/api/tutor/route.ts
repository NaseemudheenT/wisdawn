/**
 * The Wisdawn tutor. Answers any question about English (and gently anything else) through Wisdawn's AI gateway
 * (Gemini, Groq, OpenRouter or Anthropic, whichever are set up), streaming the reply as plain text. With no provider
 * set up it answers 503 and the app uses its built-in helper.
 */
import { aiReady, AIError, streamAI, toPlainTextStream } from "@/lib/server/ai";
import { audienceOf } from "@/lib/server/ai/audience";
import { guardAI } from "@/lib/server/rate-limit";

type Turn = { role: "user" | "assistant"; content: string };
type Body = { messages: Turn[]; learner?: { name?: string; level?: string; ageGroup?: string; native?: string } };

export async function POST(req: Request) {
  if (!aiReady()) return Response.json({ error: "not-configured" }, { status: 503 });
  const blocked = guardAI(req, "tutor", { perMinute: 30, perDay: 400, maxBytes: 48_000 });
  if (blocked) return blocked;
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-14)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2500) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length) return Response.json({ error: "bad-request" }, { status: 400 });
  const l = body.learner ?? {};
  const young = l.ageGroup === "Under 13";
  const system = [
    "You are the Wisdawn tutor, a warm, clear and expert English teacher inside the Wisdawn learning app (British English).",
    `The learner${l.level ? ` studies at ${l.level} level` : ""}${l.native ? `, and speaks ${l.native.slice(0, 30)}` : ""}${l.ageGroup ? ` (age group ${l.ageGroup})` : ""}.`,
    "Answer exactly what they ask, simply and correctly, at their level. Prefer short paragraphs and a few examples over long lists.",
    "If their message has English mistakes, first show the corrected sentence and one short reason, then answer.",
    "You can help with grammar, vocabulary, pronunciation, writing, speaking practice, exams and work English; you may also answer general questions, explained in clear English.",
    "If asked to practise, ask one question at a time and wait for the answer.",
    young ? "The learner is a child: keep everything friendly, simple and age-appropriate, and never ask for personal details." : "",
    "Never claim to be human. Keep replies under 180 words unless they ask for more.",
  ]
    .filter(Boolean)
    .join(" ");
  let st;
  try {
    st = await streamAI({
      feature: "tutor",
      system,
      personal: l.name ? `The learner is called ${l.name.slice(0, 40)}.` : "",
      messages,
      maxTokens: 900,
      audience: audienceOf({ ageGroup: l.ageGroup }),
      signal: req.signal,
      modelHint: "tutor",
    });
  } catch (e) {
    const kind = e instanceof AIError ? e.kind : "server";
    if (kind === "aborted") return new Response(null, { status: 499 });
    return Response.json({ error: kind === "config" ? "not-configured" : "ai-unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
  return new Response(toPlainTextStream(st.events), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}

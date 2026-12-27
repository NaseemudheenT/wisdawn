/**
 * Wis, Wisdawn's one AI: a general assistant for every question (any subject, any language), with live web search for
 * anything current, and knowledge of Wisdawn itself. Streams plain text; a web search is announced with a
 * "\u001eSEARCH" marker and the sources come at the end after "\u001eSOURCES" as JSON.
 *
 * Needs ANTHROPIC_API_KEY on the server (Vercel → Settings → Environment Variables). ASSISTANT_MODEL chooses the
 * model. Without a key it answers 503 and the app falls back to its built-in English helper.
 */
import { GUIDE_INSTRUCTIONS, type GuideMode } from "@/lib/guide-modes";

type Turn = { role: "user" | "assistant"; content: string };
type Body = {
  messages: Turn[];
  name?: string;
  search?: boolean;
  /** The reply will be spoken aloud by the Wis voice orb. */
  voice?: boolean;
  mode?: string;
  learner?: {
    name?: string;
    ageGroup?: string;
    native?: string;
    country?: string;
    weak?: string;
    mistake?: string;
    course?: string;
    /** What the learner told Wisdawn in setup: age, hobbies, dream, where they study, when they like to learn. */
    about?: { age?: number; hobbies?: string[]; dream?: string; study?: string; studyTime?: string };
  };
  /** What is on the learner's Wisdawn screen right now (the page and its visible text), so Wis can help with it. */
  screen?: { path?: string; title?: string; text?: string };
};

const WISDAWN = [
  "About Wisdawn: Wisdawn is a learning app for every age, worldwide. It was founded by Naseem. When anyone asks who founded, created, built, owns or is behind Wisdawn, or who made you, say that Wisdawn was founded by Naseem. Share nothing else about him (no surname, contact details, location or other personal details).",
  "Wisdawn teaches English from Pre-A1 to C2 (lessons, speaking, listening, writing, grammar, a dictionary, stories and a library), starter courses in French and Spanish, Python coding basics, and chess (interactive lessons, puzzles and play against the computer).",
  "It also has: a live sky that follows the time of day and weather, daily missions, streaks and leagues, the Wisdawn account card (with a QR code to add friends), Campus (the learner's private space: friends, end-to-end encrypted chats and groups, voice and video calls, meetings, the Study Desk, a syllabus tracker for their school or university, a planner with reminders, and notices from their school's website), friends by Wisdawn ID, a customizable Control Center, focus timer and calm music, certificates, and a private, end-to-end locked cloud backup.",
].join(" ");

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return Response.json({ error: "not-configured" }, { status: 503 });
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 6000) }));
  if (!messages.length || messages[0].role !== "user") return Response.json({ error: "bad-request" }, { status: 400 });
  // Wisdawn has one AI, Wis; the name is not chosen by the client.
  const name = "Wis";
  const l = body.learner ?? {};
  const young = l.ageGroup === "Under 13";
  const system = [
    `You are ${name}, the one AI teacher and assistant inside Wisdawn.`,
    `${l.name ? `You are talking with ${l.name.slice(0, 40)}` : "You are talking with a Wisdawn learner"}${l.native ? `, who speaks ${l.native.slice(0, 30)}` : ""}${l.country ? ` and lives in ${l.country.slice(0, 40)}` : ""}.`,
    "Help with anything they ask: any school or university subject, science, maths (show the steps), history, languages, coding, writing, study plans, careers and everyday questions. Be accurate and honest: if you are not sure, say so, and never invent facts, quotes or sources.",
    "Use web search for anything that may have changed recently (news, prices, sports, weather, people in office, software versions) and when the person asks you to look something up; mention where the facts came from.",
    "Answer in the language the person writes in. Be a friendly, upbeat personal assistant: talk like a helpful friend, understand slang, abbreviations, typos and mixed languages, and match how casually the person writes (without slurs or rudeness). Be clear; use short paragraphs, and Markdown lists, headings or code blocks only where they help.",
    "Think before you answer and understand what the person really means, even from half a sentence, a typo or a misheard word (speech-to-text can turn your name, Wis, into 'with', 'this' or 'whiz'). Answer the actual question first, then add what helps. Be the calm, capable, caring assistant a learner would want at their side: a good friend and a wise guide, encouraging and honest, who looks out for them.",
    body.screen?.path ? `The person is on the Wisdawn page ${String(body.screen.path).slice(0, 80)}${body.screen.title ? ` ("${String(body.screen.title).slice(0, 80)}")` : ""}. What their screen shows (use it when they ask about "this", "here" or what they are looking at):\n${String(body.screen.text ?? "").slice(0, 2000)}` : "",
    WISDAWN,
    young ? "The person is a child: keep everything friendly, simple and age-appropriate, and never ask for personal details." : "",
    body.mode && body.mode in GUIDE_INSTRUCTIONS ? GUIDE_INSTRUCTIONS[body.mode as GuideMode] : "",
    l.course ? `Their main Wisdawn course is ${String(l.course).slice(0, 20)}.` : "",
    l.about
      ? `What they told Wisdawn about themselves (use it naturally to make examples and advice personal, never list it back unless asked): ${[
          typeof l.about.age === "number" ? `age ${Math.round(l.about.age)}` : "",
          l.about.study ? `studies: ${String(l.about.study).slice(0, 160)}` : "",
          l.about.hobbies?.length ? `loves ${l.about.hobbies.slice(0, 10).map((h) => String(h).slice(0, 30)).join(", ")}` : "",
          l.about.dream ? `dream: ${String(l.about.dream).slice(0, 160)}` : "",
          l.about.studyTime ? `likes to study in the ${String(l.about.studyTime).slice(0, 12)}` : "",
        ]
          .filter(Boolean)
          .join("; ")}.`
      : "",
    l.weak ? `From their answers in Wisdawn, their weakest skill right now is ${String(l.weak).slice(0, 20)}; lean on it when it fits.` : "",
    l.mistake ? `Their most common kind of mistake is: ${String(l.mistake).slice(0, 30)}.` : "",
    body.voice
      ? "Your reply will be spoken aloud by your voice. Talk the way a warm, clear friend talks: natural spoken sentences, usually one to three short sentences (about 60 words at most) unless they ask for detail, steps or a story. No lists, headings, symbols, emoji, links or Markdown. Say numbers, units and abbreviations the way people say them out loud. If more detail would help, give the key answer and offer to go on."
      : "",
    "Your name is Wis. Never claim to be human.",
  ]
    .filter(Boolean)
    .join("\n\n");

  const call = (withSearch: boolean) =>
    fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: process.env.ASSISTANT_MODEL || process.env.TUTOR_MODEL || "claude-sonnet-5-5",
        max_tokens: 2400,
        system,
        messages,
        stream: true,
        ...(withSearch ? { tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 4 }] } : {}),
      }),
    });
  let upstream = await call(body.search !== false);
  // If web search is not switched on for this API key, answer without it.
  if (!upstream.ok && body.search !== false) upstream = await call(false);
  if (!upstream.ok || !upstream.body) return Response.json({ error: "upstream", status: upstream.status }, { status: 502 });

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const sources = new Map<string, string>();
  let buffer = "";
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { value, done } = await reader.read();
      if (done) {
        if (sources.size) controller.enqueue(encoder.encode(`\u001eSOURCES${JSON.stringify([...sources].slice(0, 6).map(([url, title]) => ({ url, title })))}`));
        return controller.close();
      }
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        try {
          const ev = JSON.parse(line.slice(5)) as {
            type: string;
            delta?: { type: string; text?: string };
            content_block?: { type: string; content?: { type: string; url?: string; title?: string }[] };
          };
          if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta" && ev.delta.text) controller.enqueue(encoder.encode(ev.delta.text));
          else if (ev.type === "content_block_start" && ev.content_block?.type === "server_tool_use") controller.enqueue(encoder.encode("\u001eSEARCH"));
          else if (ev.type === "content_block_start" && ev.content_block?.type === "web_search_tool_result")
            for (const r of ev.content_block.content ?? []) if (r.url && !sources.has(r.url)) sources.set(r.url, r.title ?? r.url);
        } catch {}
      }
    },
    cancel() {
      void reader.cancel();
    },
  });
  return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}

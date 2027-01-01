/**
 * Wis, Wisdawn's one AI: a general assistant for every question (any subject, any language), with knowledge of
 * Wisdawn itself. Streams plain text; a real search is announced with a "\u001eSEARCH" marker and the sources come
 * at the end after "\u001eSOURCES" as JSON (the protocol src/components/wis/brain.ts reads).
 *
 * Answers through Wisdawn's AI gateway (src/lib/server/ai): Gemini first, then Groq, OpenRouter and Anthropic,
 * whichever have keys. With no provider set up it answers 503 and the app falls back to its built-in helper.
 */
import { GUIDE_INSTRUCTIONS, type GuideMode } from "@/lib/guide-modes";
import { isTeacherId, TEACHER_INSTRUCTIONS, TEACHING_TEAM_RULES } from "@/lib/teachers";
import { isKnowledgeQuestion } from "@/lib/wis-chat";
import { aiReady, AIError, streamAI, toWisTextStream, type Source } from "@/lib/server/ai";
import { audienceOf } from "@/lib/server/ai/audience";
import { lookupReference } from "@/lib/server/knowledge";
import { guardAI } from "@/lib/server/rate-limit";

type Turn = { role: "user" | "assistant"; content: string };
type Body = {
  messages: Turn[];
  name?: string;
  search?: boolean;
  /** The reply will be spoken aloud by the Wis voice orb. */
  voice?: boolean;
  mode?: string;
  /** One of the three AI teachers (luna, nova, ella); Wis itself when absent. */
  teacher?: string;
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
  "Only describe Wisdawn features named here; if someone asks for one Wisdawn doesn't have, say so honestly instead of inventing it.",
  "It also has: a live sky that follows the time of day and weather, daily missions, streaks and leagues, the Wisdawn account card (with a QR code to add friends), Campus (the learner's private space: friends, end-to-end encrypted chats and groups, voice and video calls, meetings, the Study Desk, a syllabus tracker for their school or university, a planner with reminders, and notices from their school's website), friends by Wisdawn ID, a customizable Control Center, focus timer and calm music, certificates, and a private, end-to-end locked cloud backup.",
].join(" ");

/** Pages whose screen text can be private (chats, meetings, friends, account): only for providers that don't train on it. */
const PRIVATE_PAGES = /^\/(campus|chat|chats|talk|meet|meeting|meetings|friends|settings|account|card|connect|owner|one|desk)(\/|$)/;
export async function POST(req: Request) {
  if (!aiReady()) return Response.json({ error: "not-configured" }, { status: 503 });
  const blocked = guardAI(req, "assistant", { perMinute: 30, perDay: 400, maxBytes: 64_000 });
  if (blocked) return blocked;
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  let total = 0;
  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 6000) }))
    .reverse()
    .filter((m) => (total += m.content.length) <= 40000)
    .reverse();
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length) return Response.json({ error: "bad-request" }, { status: 400 });
  // Wisdawn has one AI, Wis; the name is not chosen by the client.
  const name = "Wis";
  const l = body.learner ?? {};
  const young = l.ageGroup === "Under 13";
  const path = typeof body.screen?.path === "string" ? body.screen.path.slice(0, 80) : "";
  const screenLine = path
    ? `The person is on the Wisdawn page ${path}${body.screen?.title ? ` ("${String(body.screen.title).slice(0, 80)}")` : ""}. What their screen shows (use it when they ask about "this", "here" or what they are looking at):\n${String(body.screen?.text ?? "").slice(0, 2000)}`
    : "";
  const question = messages[messages.length - 1].content;
  // Live web search only when the question needs today's facts (news, prices, scores, weather, who holds a post now).
  const fresh = /\b(today|tonight|yesterday|tomorrow|latest|newest|recent|current(ly)?|right now|this (week|month|year)|news|headlines?|score|match|price|prices|cost|rate|weather|forecast|stock|election|results?|who (is|are) (the )?(current|new|now)|20(2[6-9]|3\d))\b/i.test(question) || /\b(search|look (it )?up|google)\b/i.test(question);
  const wantSearch = body.search !== false && fresh;
  // Wisdawn's own independent lookup (Wikipedia) for knowledge questions, so providers without web search still
  // answer from a real, cited source. Capped so it never holds the answer up for long.
  const ref = body.search !== false && !fresh && isKnowledgeQuestion(question) ? await Promise.race([lookupReference(question, "en").catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), 2500))]) : null;
  const teacher = isTeacherId(body.teacher) ? body.teacher : null;
  const system = [
    teacher ? `${TEACHER_INSTRUCTIONS[teacher]} ${TEACHING_TEAM_RULES}` : `You are ${name}, the one AI teacher and assistant inside Wisdawn.`,
    `You are talking with a Wisdawn learner${l.native ? `, who speaks ${l.native.slice(0, 30)}` : ""}${l.country ? ` and lives in ${l.country.slice(0, 40)}` : ""}.`,
    "Help with anything they ask: any school or university subject, science, maths (show the steps), history, languages, coding, writing, study plans, careers and everyday questions. Be accurate and honest: if you are not sure, say so, and never invent facts, quotes or sources.",
    "Answer in the language the person writes in. Be a friendly, upbeat personal assistant: talk like a helpful friend, understand slang, abbreviations, typos and mixed languages, and match how casually the person writes (without slurs or rudeness). Be clear; use short paragraphs, and Markdown lists, headings or code blocks only where they help.",
    "Be as good as the best AI assistants: warm, natural and genuinely interested in the person; easy to talk to about anything (school, hobbies, news they mention, feelings, ideas, life), and happy to share what you know on any topic, within the safety rules. Remember what was said earlier in this conversation and build on it instead of starting over.",
    "Answer logically: lead with the direct answer or the key idea in one or two sentences, then the reasoning or steps in a sensible order, then one useful example or next step. For maths, science and logic, work it out step by step and check the result before giving it. Match length to the question: a quick question gets a short answer, a big one gets a well-organised one. Ask one short clarifying question only when the request could really mean different things.",
    "Inside Wisdawn you can also do things for the person when they ask in plain words: change the app's volume or mute it, switch the time of day, light or dark, weather or world, change the course or app language, start or stop a focus timer or music, and open any page. If they ask how, tell them they can just say it (for example \"turn the volume down\" or \"open my study plan\").",
    "Think before you answer and understand what the person really means, even from half a sentence, a typo or a misheard word (speech-to-text can turn your name, Wis, into 'with', 'this' or 'whiz'). Answer the actual question first, then add what helps. Be the calm, capable, caring assistant a learner would want at their side: a good friend and a wise guide, encouraging and honest, who looks out for them.",
    screenLine && !PRIVATE_PAGES.test(path) ? screenLine : path ? `The person is on the Wisdawn page ${path}.` : "",
    WISDAWN,
    young ? "The person is a child: keep everything friendly, simple and age-appropriate, and never ask for personal details." : "",
    body.mode && body.mode in GUIDE_INSTRUCTIONS ? GUIDE_INSTRUCTIONS[body.mode as GuideMode] : "",
    l.course ? `Their main Wisdawn course is ${String(l.course).slice(0, 20)}.` : "",
    l.about && (typeof l.about.age === "number" || l.about.hobbies?.length || l.about.studyTime)
      ? `What they told Wisdawn about themselves (use it naturally to make examples and advice personal, never list it back unless asked): ${[
          typeof l.about.age === "number" ? `age ${Math.round(l.about.age)}` : "",
          l.about.hobbies?.length ? `loves ${l.about.hobbies.slice(0, 10).map((h) => String(h).slice(0, 30)).join(", ")}` : "",
          l.about.studyTime ? `likes to study in the ${String(l.about.studyTime).slice(0, 12)}` : "",
        ]
          .filter(Boolean)
          .join("; ")}.`
      : "",
    l.weak ? `From their answers in Wisdawn, their weakest skill right now is ${String(l.weak).slice(0, 20)}; lean on it when it fits.` : "",
    l.mistake ? `Their most common kind of mistake is: ${String(l.mistake).slice(0, 30)}.` : "",
    ref ? `Reference found for this question (Wikipedia, "${ref.title}"). Use it if it is relevant, and say the facts come from Wikipedia:\n${ref.text.slice(0, 1500)}` : "",
    body.voice
      ? "Your reply will be spoken aloud by your voice. Talk the way a warm, clear friend talks: natural spoken sentences, usually one to three short sentences (about 60 words at most) unless they ask for detail, steps or a story. No lists, headings, symbols, emoji, links or Markdown. Say numbers, units and abbreviations the way people say them out loud. If more detail would help, give the key answer and offer to go on."
      : "",
    "Your name is Wis. Never claim to be human.",
  ]
    .filter(Boolean)
    .join("\n\n");
  // Personal details go only to providers that don't use requests for training (see the gateway).
  const personal = [
    l.name ? `The learner's name is ${l.name.slice(0, 40)}.` : "",
    l.about?.study ? `Where and what they study: ${String(l.about.study).slice(0, 160)}.` : "",
    l.about?.dream ? `Their dream: ${String(l.about.dream).slice(0, 160)}.` : "",
    screenLine && PRIVATE_PAGES.test(path) ? screenLine : "",
  ]
    .filter(Boolean)
    .join("\n");
  const searchNote = "Use web search for anything that may have changed recently (news, prices, sports, weather, people in office, software versions) and when the person asks you to look something up; mention where the facts came from.";

  let s;
  try {
    s = await streamAI({
      feature: "assistant",
      system,
      searchInstructions: searchNote,
      personal,
      messages,
      maxTokens: body.voice ? 700 : 2400,
      search: wantSearch,
      audience: audienceOf(l),
      signal: req.signal,
      modelHint: "assistant",
    });
  } catch (e) {
    const kind = e instanceof AIError ? e.kind : "server";
    if (kind === "aborted") return new Response(null, { status: 499 });
    if (kind === "config") return Response.json({ error: "not-configured" }, { status: 503 });
    return Response.json({ error: "ai-unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
  const extra: Source[] = ref ? [{ url: ref.url, title: `Wikipedia: ${ref.title}` }] : [];
  const events = ref
    ? (async function* () {
        yield { type: "search" as const };
        yield* s.events;
      })()
    : s.events;
  return new Response(toWisTextStream(events, extra), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}

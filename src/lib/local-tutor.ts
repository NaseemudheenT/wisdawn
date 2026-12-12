/**
 * The tutor's built-in helper, used when the AI service is not switched on or the device
 * is offline: word meanings from the open dictionary, the matching rule from the lessons,
 * or a spelling and grammar check of the learner's sentence.
 */
import { course } from "@/lib/progress";
import { getLessonContent } from "@/data/lessons";

async function meaning(word: string) {
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { meanings?: { partOfSpeech: string; definitions: { definition: string; example?: string }[] }[] }[];
    const m = data[0]?.meanings?.slice(0, 2) ?? [];
    if (!m.length) return null;
    return `**${word}**\n${m.map((x) => `(${x.partOfSpeech}) ${x.definitions[0].definition}${x.definitions[0].example ? `\nExample: “${x.definitions[0].example}”` : ""}`).join("\n")}`;
  } catch {
    return null;
  }
}

function rule(question: string) {
  const words = question.toLowerCase().match(/[a-z']{3,}/g) ?? [];
  const stop = new Set(["what", "when", "how", "the", "and", "you", "use", "does", "can", "with", "for", "explain", "please", "this", "that", "are", "why", "more", "simply", "about"]);
  const keys = words.filter((w) => !stop.has(w));
  if (!keys.length) return null;
  let best: { score: number; text: string } | null = null;
  for (const l of course.filter((x) => x.ready))
    for (const e of getLessonContent(l.id)?.exercises ?? []) {
      if (e.kind !== "rule") continue;
      const hay = `${e.title} ${e.body} ${(e.points ?? []).join(" ")}`.toLowerCase();
      const score = keys.reduce((n, k) => n + (hay.includes(k) ? (e.title.toLowerCase().includes(k) ? 3 : 1) : 0), 0);
      if (score && (!best || score > best.score)) best = { score, text: `**${e.title}**\n${e.body}${e.examples?.length ? `\n${e.examples.slice(0, 3).map((x) => `• ${x.text}`).join("\n")}` : ""}` };
    }
  return best && best.score >= 2 ? best.text : null;
}

async function grammar(text: string) {
  try {
    const res = await fetch("https://api.languagetool.org/v2/check", { method: "POST", body: new URLSearchParams({ text, language: "en-GB" }) });
    if (!res.ok) return null;
    const data = (await res.json()) as { matches: { offset: number; length: number; message: string; replacements: { value: string }[] }[] };
    if (!data.matches.length) return "That sentence looks correct. Well done! Try a longer one, or ask me about a word or a rule.";
    let fixed = text;
    for (const m of [...data.matches].sort((a, b) => b.offset - a.offset)) if (m.replacements[0]) fixed = fixed.slice(0, m.offset) + m.replacements[0].value + fixed.slice(m.offset + m.length);
    return `Here it is corrected:\n**${fixed}**\n${data.matches.slice(0, 4).map((m) => `• ${m.message}`).join("\n")}`;
  } catch {
    return null;
  }
}

export async function localTutor(text: string) {
  const t = text.trim();
  const ask = /^(?:what(?:'s| is| does)\s+(?:the\s+)?(?:meaning of\s+)?|define\s+|meaning of\s+)["“]?([a-z'-]+)["”]?(?:\s+mean)?\??$/i.exec(t) ?? /^([a-z'-]+)\??$/i.exec(t);
  if (ask) {
    const m = await meaning(ask[1].toLowerCase());
    if (m) return m;
  }
  if (/\?$|^(how|when|why|what|which|explain)\b/i.test(t)) {
    const r = rule(t);
    if (r) return r;
  }
  const g = await grammar(t);
  if (g) return g;
  return "I couldn't reach the internet just now. Check your connection, or open the Lesson handbook for every rule.";
}

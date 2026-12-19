import { subjects, type Subject } from "./subjects";

/**
 * Wisdawn's own explainer reels, made from the real subject lessons: each lesson becomes a short narrated reel
 * (the idea in a few beats, a real example, where you meet it, and one quick question to think about).
 */
export type ReelBeat =
  | { kind: "title"; text: string; sub: string }
  | { kind: "idea" | "example" | "world"; text: string }
  | { kind: "think"; text: string; options: string[]; answer: number; why: string };

export type Reel = {
  id: string;
  subject: string;
  subjectName: string;
  icon: string;
  colour: [string, string];
  title: string;
  beats: ReelBeat[];
  /** Where to learn it properly. */
  href?: string;
  by: "wisdawn" | "ai";
};

/** Short enough to read on a phone: the first sentence or two of a paragraph. */
function trim(text: string, max = 190) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return end > 60 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function lessonReels(s: Subject): Reel[] {
  return s.units.flatMap((u) =>
    u.lessons.map((l) => {
      const q = l.check[0];
      const beats: ReelBeat[] = [
        { kind: "title", text: l.title, sub: s.name },
        ...l.learn.slice(0, 3).map((t) => ({ kind: "idea" as const, text: trim(t) })),
        ...(l.examples[0] ? [{ kind: "example" as const, text: trim(l.examples[0]) }] : []),
        { kind: "world", text: trim(l.realWorld) },
        ...(q ? [{ kind: "think" as const, text: q.q, options: q.options, answer: q.answer, why: trim(q.why, 160) }] : []),
      ];
      return { id: l.id.startsWith(s.id) ? l.id : `${s.id}-${l.id}`, subject: s.id, subjectName: s.name, icon: s.icon, colour: s.colour, title: l.title, beats, href: `/subjects/${s.id}/${l.id}`, by: "wisdawn" as const };
    }),
  );
}

export const explainerReels: Reel[] = subjects.flatMap(lessonReels);

/** Interleave subjects so the feed doesn't show one subject many times in a row. */
export function mixedFeed(first?: string): Reel[] {
  const by = new Map<string, Reel[]>();
  for (const r of explainerReels) by.set(r.subject, [...(by.get(r.subject) ?? []), r]);
  const order = [...by.keys()].sort((a, b) => (a === first ? -1 : b === first ? 1 : 0));
  const out: Reel[] = [];
  for (let i = 0; out.length < explainerReels.length; i++) for (const k of order) if (by.get(k)![i]) out.push(by.get(k)![i]);
  return out;
}

/** How a beat is read aloud. */
export function beatSpeech(b: ReelBeat) {
  return b.kind === "title" ? `${b.text}.` : b.kind === "think" ? `Think about it. ${b.text}` : b.text;
}

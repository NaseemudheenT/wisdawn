import { subjects, type Subject } from "./subjects";
import { units as englishUnits } from "./curriculum";
import { courseBooks } from "./course-books";
import { courses } from "@/lib/courses";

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

/**
 * Reels for one course only: the subject's lesson reels, the English units, or the chapters of the course's own
 * lessons (French, Spanish, coding, chess), so the feed always matches what the learner is studying.
 */
export function courseReels(courseId: string): Reel[] {
  const fromSubject = explainerReels.filter((r) => r.subject === courseId);
  if (fromSubject.length) return fromSubject;
  const c = courses.find((x) => x.id === courseId);
  const icon = c?.flag ?? "📘";
  const name = c?.name ?? "Your course";
  const colours: [string, string][] = [["#2747b8", "#0e1b52"], ["#7a42a8", "#24123a"], ["#1f7a8c", "#0d2230"], ["#c0392b", "#5a1410"], ["#b07a1c", "#2a1a0a"]];
  if (courseId === "english") {
    return englishUnits.map((u, i) => ({
      id: `english-${u.id}`,
      subject: "english",
      subjectName: name,
      icon,
      colour: colours[i % colours.length],
      title: u.title,
      beats: [
        { kind: "title" as const, text: u.title, sub: `English · ${u.levelId === "pre-a1" ? "Pre-A1" : u.levelId.toUpperCase()}` },
        { kind: "idea" as const, text: trim(u.summary) },
        ...u.covers.slice(0, 3).map((t) => ({ kind: "idea" as const, text: trim(t) })),
        { kind: "world" as const, text: trim(u.milestone) },
      ],
      href: `/learn`,
      by: "wisdawn" as const,
    }));
  }
  return courseBooks(courseId).flatMap((b, bi) =>
    b.chapters.slice(0, 12).map((ch, ci) => ({
      id: `${courseId}-${b.id}-${ci}`,
      subject: courseId,
      subjectName: name,
      icon,
      colour: colours[(bi + ci) % colours.length],
      title: ch.title,
      beats: [
        { kind: "title" as const, text: ch.title, sub: b.title },
        ...ch.paragraphs.filter((p) => p.trim().length > 20).slice(0, 4).map((t) => ({ kind: "idea" as const, text: trim(t) })),
      ],
      href: c?.href ?? "/learn",
      by: "wisdawn" as const,
    })),
  ).filter((r) => r.beats.length > 1);
}


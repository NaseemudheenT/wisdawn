/**
 * One question bank for the learning tools (placement test, lightning round,
 * mock exam, daily challenge): every multiple-choice and gap-fill question in
 * the written lessons, tagged with its lesson and unit.
 */
import type { Exercise } from "@/data/types";
import { getLessonContent } from "@/data/lessons";
import { course } from "./progress";

export type Question = { id: string; prompt: string; examples?: string[]; options: string[]; answer: number; explanation: string; audio?: string; lessonId: string; unitId: string; unitTitle: string; levelId: string };

export function toQuestion(e: Exercise, ref: (typeof course)[number]): Question | null {
  const base = { id: `${ref.id}:${e.id}`, lessonId: ref.id, unitId: ref.unit.id, unitTitle: ref.unit.title, levelId: ref.unit.levelId };
  if (e.kind === "choice" && e.options.length >= 2) return { ...base, prompt: e.prompt, examples: e.examples, options: e.options, answer: e.answer, explanation: e.explanation, audio: e.audio };
  if (e.kind === "blank" && e.options.includes(e.answer)) return { ...base, prompt: `${e.before} ___ ${e.after}`.trim(), options: e.options, answer: e.options.indexOf(e.answer), explanation: e.explanation };
  return null;
}

let cache: Question[] | null = null;
/** Every question from every written lesson (tests and challenges excluded: they reuse lessons). */
export function allQuestions(): Question[] {
  if (cache) return cache;
  cache = course
    .filter((l) => l.ready && l.kind !== "exam" && l.kind !== "mastery")
    .flatMap((ref) => (getLessonContent(ref.id)?.exercises ?? []).map((e) => toQuestion(e, ref)).filter((q): q is Question => q !== null));
  return cache;
}

/** A stable shuffle for a seed, so a day's challenge is the same all day. */
export function seededShuffle<T>(list: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

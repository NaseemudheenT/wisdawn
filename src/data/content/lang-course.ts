import type { Exercise, LessonBrief, LessonContent, LessonRef } from "../types";
import type { Draft } from "./builders";

/**
 * A short course built on the same lesson player as English: units of lessons, each
 * ending in a review that must be passed. Used by French, Spanish and Coding.
 */
export type CourseLesson = {
  slug: string;
  title: string;
  objective: string;
  canDo: string;
  brief: LessonBrief;
  minutes: number;
  items: Draft[];
};
export type CourseUnit = {
  number: number;
  title: string;
  summary: string;
  covers: string[];
  lessons: CourseLesson[];
};
export type CourseLessonRef = LessonRef & { unit: number; unitTitle: string };

export type ShortCourse = {
  /** Route key: lessons live at /lesson/<key>/<id>. */
  key: string;
  name: string;
  /** Speech language for voices and recognition, e.g. fr-FR. */
  lang: string;
  home: string;
  /** Show code in a typewriter face (Coding). */
  code?: boolean;
  units: CourseUnit[];
  list: CourseLessonRef[];
  get: (id: string) => LessonContent | null;
};

/** Lowercase, no punctuation: the forgiving form answers are compared in. */
export const plain = (t: string) =>
  t
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^\p{L}\p{N}' ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

/** "Write this in English": a sentence in the course language and the English answers we accept. */
export const toEnglish =
  (language: string) =>
  (source: string, accepted: string[], explanation: string): Draft => ({
    kind: "translate",
    instruction: "Write this in English",
    source,
    sourceLanguage: language,
    accepted: accepted.map(plain),
    explanation,
  });

export const ex = (text: string, note: string) => ({ text, note });

const QUESTION = (e: Exercise) =>
  !["teach", "dialogue", "rule", "pitfall", "write"].includes(e.kind);

export function buildCourse(o: {
  key: string;
  name: string;
  lang: string;
  home: string;
  code?: boolean;
  units: CourseUnit[];
  skills?: LessonRef["skills"];
}): ShortCourse {
  const lessonId = (slug: string) => `${o.key}-${slug}`;
  const reviewId = (n: number) => `${o.key}-${n}-review`;
  const skills = o.skills ?? ["vocabulary", "listening", "speaking"];
  const list: CourseLessonRef[] = o.units.flatMap((u) => [
    ...u.lessons.map((l) => ({
      id: lessonId(l.slug),
      title: l.title,
      kind: "lesson" as const,
      skills,
      minutes: l.minutes,
      xp: 15,
      status: "open" as const,
      unit: u.number,
      unitTitle: u.title,
    })),
    {
      id: reviewId(u.number),
      title: "Unit review",
      kind: "exam" as const,
      skills: ["reading", "vocabulary"] as LessonRef["skills"],
      minutes: 6,
      xp: 25,
      status: "open" as const,
      unit: u.number,
      unitTitle: u.title,
    },
  ]);
  const withIds = (id: string, items: Draft[]): Exercise[] =>
    items.map((d, i) => ({ ...d, id: `${id}-${i}` }) as Exercise);
  const extra = {
    lang: o.lang,
    home: o.home,
    ...(o.code ? { style: "code" as const } : {}),
  };

  const get = (id: string): LessonContent | null => {
    for (const u of o.units) {
      if (id === reviewId(u.number)) {
        const pool = u.lessons.flatMap((l) =>
          withIds(lessonId(l.slug), l.items).filter(QUESTION),
        );
        const n = Math.min(12, pool.length);
        const step = pool.length / n;
        return {
          id,
          title: `Unit ${u.number} review`,
          unitId: `${o.key}-unit-${u.number}`,
          levelId: "a1",
          kind: "exam",
          objective: `Show what you learned in Unit ${u.number}: ${u.title}`,
          exercises: Array.from({ length: n }, (_, i) => ({
            ...pool[Math.floor(i * step)],
            id: `${id}-${i}`,
          })),
          brief: {
            learn: `Questions from every lesson in ${u.title}.`,
            why: "A unit counts as complete when you can show what you learned.",
            where: "Passing (70% or more) opens the next unit.",
          },
          canDo: `show what you learned in ${u.title}`,
          ...extra,
        };
      }
      const l = u.lessons.find((x) => lessonId(x.slug) === id);
      if (l)
        return {
          id,
          title: l.title,
          unitId: `${o.key}-unit-${u.number}`,
          levelId: "a1",
          kind: "lesson",
          objective: l.objective,
          exercises: withIds(id, l.items),
          brief: l.brief,
          canDo: l.canDo,
          ...extra,
        };
    }
    return null;
  };
  return {
    key: o.key,
    name: o.name,
    lang: o.lang,
    home: o.home,
    code: o.code,
    units: o.units,
    list,
    get,
  };
}

import type { LearnerState } from "@/lib/learner-store";
import { dayKey } from "@/lib/dates";
import { weekStart, weekXp } from "@/lib/progress";
import { subjectById } from "@/data/subjects";
import { courseQuestions, practicePool } from "@/components/lesson/practice";
import { shortCourseForId } from "@/data/short-courses";
import type { Exercise } from "@/data/types";

/** One Speed Round question: a prompt, its options and the right one; a listening question carries its audio. */
export type SpeedQ = { q: string; options: string[]; answer: number; why?: string; audio?: string; accent?: string };

function shuffle<T>(list: T[], rand: () => number = Math.random): T[] {
  const a = [...list];
  for (let k = a.length - 1; k > 0; k--) {
    const j = Math.floor(rand() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * A course exercise as a Speed Round question, or null when it can't be answered at speed. A listening question
 * whose options are meanings ("What do you hear?" Hallo: Hello / Bye) becomes a reading one ("What does Hallo
 * mean?"); one whose options are the words themselves stays a listening question, and only when this device can
 * speak the language. Questions that lean on a reading passage are left to the lessons.
 */
function fromExercise(e: Exercise, accent: string, listen: boolean): SpeedQ | null {
  if (e.kind === "choice") {
    if (e.options.length < 2 || e.examples?.length) return null;
    if (e.audio) {
      if (!e.options.some((o) => same(o, e.audio!))) return { q: `What does "${e.audio}" mean?`, options: e.options, answer: e.answer, why: e.explanation };
      return listen ? { q: "What do you hear?", options: e.options, answer: e.answer, why: e.explanation, audio: e.audio, accent } : null;
    }
    return { q: e.prompt, options: e.options, answer: e.answer, why: e.explanation };
  }
  if (e.kind === "blank") {
    const at = e.options.indexOf(e.answer);
    return at >= 0 ? { q: `${e.before} ___ ${e.after}`.trim(), options: e.options, answer: at } : null;
  }
  return null;
}

/** The course's own word list, read from its explanations ("Danke means \"Thank you\"."). */
const MEANS = /^(.+?) means "(.+)"\.?$/;
function glossary(list: Exercise[]): { term: string; meaning: string }[] {
  const out: { term: string; meaning: string }[] = [];
  for (const e of list) {
    if (e.kind !== "choice" && e.kind !== "translate") continue;
    const m = MEANS.exec((e.explanation ?? "").trim());
    if (!m) continue;
    const term = m[1].trim();
    const meaning = m[2].trim().replace(/\.$/, "");
    if (!term || !meaning || out.some((x) => same(x.term, term) || same(x.meaning, meaning))) continue;
    out.push({ term, meaning });
  }
  return out;
}

/** Both directions for every word the course teaches, with the other words as the wrong answers. */
function wordQuestions(words: { term: string; meaning: string }[]): SpeedQ[] {
  if (words.length < 4) return [];
  const isNum = (x: string) => /^\d+$/.test(x);
  // wrong answers of the same sort: numbers with numbers, words and phrases with words and phrases
  const others = (k: number, pick: (w: { term: string; meaning: string }) => string) => {
    const pool = words.filter((w, j) => j !== k && !same(pick(w), pick(words[k])));
    const like = pool.filter((w) => isNum(w.meaning) === isNum(words[k].meaning));
    return shuffle(like.length >= 2 ? like : pool).slice(0, 2).map(pick);
  };
  return words.flatMap((w, k) => [
    { q: `What does "${w.term}" mean?`, options: [w.meaning, ...others(k, (x) => x.meaning)], answer: 0, why: `${w.term} means "${w.meaning}".` },
    { q: `How do you say "${w.meaning}"?`, options: [w.term, ...others(k, (x) => x.term)], answer: 0, why: `${w.term} means "${w.meaning}".` },
  ]).filter((q) => q.options.length >= 3);
}

/**
 * The questions for a Speed Round in a course: the learner's own finished lessons first (enough of them for a
 * round), otherwise the course's opening lessons, so a new learner can play on day one. Subjects use their lesson
 * checks; language courses add both directions of the words they teach. Options are shuffled each round with the
 * right answer kept. `listen` says whether this device can speak the course's language.
 */
export function speedQuestions(s: LearnerState, courseId: string, listen = false, rand: () => number = Math.random): SpeedQ[] {
  const sub = subjectById(courseId);
  const short = shortCourseForId(courseId);
  const accent = short?.lang ?? "en-GB";
  let list: SpeedQ[];
  if (sub) {
    list = sub.units.flatMap((u) => u.lessons.flatMap((l) => l.check.map((c) => ({ q: c.q, options: c.options, answer: c.answer, why: c.why }))));
  } else {
    const build = (ex: Exercise[]) => [
      ...(ex.map((e) => fromExercise(e, accent, listen)).filter(Boolean) as SpeedQ[]),
      ...(short && !short.code ? wordQuestions(glossary(ex)) : []),
    ];
    const mine = build(practicePool(s, undefined, courseId));
    list = mine.length >= 12 ? mine : build(courseQuestions(courseId)).slice(0, 120);
  }
  const seen = new Set<string>();
  return shuffle(
    list.filter((x) => {
      const key = `${x.q}|${x.audio ?? ""}|${x.options[x.answer]}`;
      return seen.has(key) ? false : (seen.add(key), true);
    }),
    rand,
  ).map((x) => {
    const order = shuffle(
      x.options.map((_, k) => k),
      rand,
    );
    return { ...x, options: order.map((k) => x.options[k]), answer: order.indexOf(x.answer) };
  });
}

/** A repeatable random sequence from a word (the same day and course always give the same questions). */
export function seeded(word: string) {
  let h = 1779033703 ^ word.length;
  for (let k = 0; k < word.length; k++) h = Math.imul(h ^ word.charCodeAt(k), 3432918353);
  let a = (h << 13) | (h >>> 19);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Today's Daily Five for a course: five questions from the course's opening lessons, the same for everyone on the
 * same day, in the same order with the same options.
 */
export function dailyFive(courseId: string, day: string): SpeedQ[] {
  const fresh = { lessons: {}, claimed: [] } as unknown as LearnerState;
  return speedQuestions(fresh, courseId, false, seeded(`${day}:${courseId}`)).slice(0, 5);
}

/** One Word Match pair: a short prompt and its answer. */
export type MatchPair = { left: string; right: string };

/**
 * Six pairs for a Word Match from the learner's course: a word and its meaning in language courses, a short
 * question and its answer elsewhere. Only short, unambiguous pairs (no two the same on either side).
 */
export function matchPairs(s: LearnerState, courseId: string, count = 6): MatchPair[] {
  const out: MatchPair[] = [];
  const used = new Set<string>();
  for (const q of speedQuestions(s, courseId, false)) {
    // questions that only make sense next to their own options ("Which word is spelled right?") can't be a pair
    if (q.audio || /^How do you say /.test(q.q) || /\b(spell(ed|ing)?|correct|odd one|which sentence|which word|which is right|which one is right|choose)\b/i.test(q.q)) continue;
    const word = /^What does "(.+)" mean\?$/.exec(q.q)?.[1];
    const left = (word ?? q.q).trim();
    const right = q.options[q.answer]?.trim() ?? "";
    if (!left || !right || left.length > (word ? 40 : 64) || right.length > 32 || left.includes("___")) continue;
    const kl = left.toLowerCase();
    const kr = right.toLowerCase();
    if (used.has(`l:${kl}`) || used.has(`r:${kr}`)) continue;
    used.add(`l:${kl}`);
    used.add(`r:${kr}`);
    out.push({ left, right });
    if (out.length === count) break;
  }
  return out;
}

/** This week's event: one themed challenge for everyone, the same all week, changing every Monday. */
export type WeeklyEvent = { id: string; title: string; goal: string; progress: number; target: number; reward: number; key: string; claimed: boolean; done: boolean; endsIn: string; tone: [string, string] };

const EVENTS = [
  { id: "speed", title: "Game Week", goal: "Play 5 games", target: 5, tone: ["#ff7a3d", "#ffb35c"] },
  { id: "streak", title: "Streak Week", goal: "Learn on 5 different days", target: 5, tone: ["#ff9f0a", "#ffd166"] },
  { id: "perfect", title: "Sharp Mind Week", goal: "Get 80 answers right", target: 80, tone: ["#30d158", "#62e0ff"] },
  { id: "rush", title: "XP Rush", goal: "Earn 300 XP", target: 300, tone: ["#3552f0", "#7a4dff"] },
  { id: "record", title: "Record Breaker", goal: "Score 15 in one Speed Round", target: 15, tone: ["#5e5ce6", "#62e0ff"] },
] as const;

export function weeklyEvent(s: LearnerState, now = new Date()): WeeklyEvent {
  const wk = weekStart(dayKey(now));
  const [y, m, d] = wk.split("-").map(Number);
  const weekNo = Math.floor(Date.UTC(y, m - 1, d) / (7 * 86400000));
  const e = EVENTS[((weekNo % EVENTS.length) + EVENTS.length) % EVENTS.length];
  const days = Object.entries(s.days).filter(([k]) => k >= wk);
  const g = s.games?.week === wk ? s.games : null;
  const progress =
    e.id === "speed" ? (g?.weekPlays ?? 0)
    : e.id === "streak" ? days.filter(([, x]) => x.xp > 0).length
    : e.id === "perfect" ? days.reduce((n, [, x]) => n + x.correct, 0)
    : e.id === "rush" ? weekXp(s)
    : (g?.weekBest ?? 0);
  const key = `event:${wk}:${e.id}`;
  const msLeft = new Date(y, m - 1, d + 7).getTime() - now.getTime();
  const dl = Math.floor(msLeft / 86400000);
  const hl = Math.floor((msLeft % 86400000) / 3600000);
  return {
    id: e.id,
    title: e.title,
    goal: e.goal,
    progress: Math.min(progress, e.target),
    target: e.target,
    reward: 60,
    key,
    claimed: s.claimed.includes(key),
    done: progress >= e.target,
    endsIn: dl > 0 ? `${dl}d ${hl}h` : `${hl}h`,
    tone: [e.tone[0], e.tone[1]],
  };
}

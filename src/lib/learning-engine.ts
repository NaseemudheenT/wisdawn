"use client";

/**
 * Wisdawn's learning brain. It runs on the device, from evidence only (real answers), and is kept separate
 * from XP: XP rewards effort, mastery measures what the learner can actually do.
 *
 * 1. Memory of every item (each question) on the FSRS model: stability (how long it will be remembered),
 *    difficulty, and the day it is due again. Remembering stretches the gap; forgetting shrinks it.
 * 2. Skill mastery: listening, reading, grammar, vocabulary, spelling, pronunciation, speaking and writing,
 *    each in one of six states built from evidence across days.
 * 3. Mistake types: every wrong answer is classed (spelling slip, word order, grammar form, wrong meaning,
 *    listening, rushed), so practice and hints target the real cause.
 * 4. Adaptive pace inside a lesson: two misses in a row bring the idea back before going on; a fast run of
 *    right answers says the learner is ready to be stretched.
 * 5. Hints in four steps (a nudge, the rule, a worked example, the answer with its reason), then a check
 *    question later in the lesson.
 */
import { useSyncExternalStore } from "react";
import type { Exercise, Skill } from "@/data/types";

/* ---------------------------------------------------------------------------------------------- */
/* Storage                                                                                          */

const KEY = "wisdawn-brain";

export type ItemMemory = {
  /** FSRS stability in days, difficulty 1–10, last review time, next due time (ms). */
  s: number;
  d: number;
  last: number;
  due: number;
  reps: number;
  lapses: number;
  skill: Skill;
  /** Where to practise it again. */
  lesson: string;
};

export type SkillRecord = {
  /** Answers seen, exponentially weighted accuracy (recent answers count more), days practised. */
  n: number;
  ewma: number;
  days: string[];
  last: number;
  /** Highest state reached, so decay can show "Needs revision". */
  peak: number;
};

export type MistakeType = "spelling" | "order" | "form" | "meaning" | "listening" | "pronunciation" | "rushed";

export type Brain = {
  v: 1;
  items: Record<string, ItemMemory>;
  skills: Partial<Record<Skill, SkillRecord>>;
  mistakes: Partial<Record<MistakeType, number>>;
};

const empty = (): Brain => ({ v: 1, items: {}, skills: {}, mistakes: {} });
let cache: Brain | null = null;
let raw = "";
const subs = new Set<() => void>();

function load(): Brain {
  if (typeof localStorage === "undefined") return empty();
  const r = localStorage.getItem(KEY) ?? "";
  if (cache && r === raw) return cache;
  raw = r;
  try {
    cache = r ? { ...empty(), ...(JSON.parse(r) as Brain) } : empty();
  } catch {
    cache = empty();
  }
  return cache;
}
function save(b: Brain) {
  cache = b;
  raw = JSON.stringify(b);
  try {
    localStorage.setItem(KEY, raw);
  } catch {}
  subs.forEach((f) => f());
}
export function readBrain() {
  return load();
}
const EMPTY = empty();
export function useBrain(): Brain {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    load,
    () => EMPTY,
  );
}

/* ---------------------------------------------------------------------------------------------- */
/* FSRS (the open spaced-repetition model, version 4.5 default weights)                              */

const W = [0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61];
const DAY = 86_400_000;
export type Grade = 1 | 2 | 3 | 4; // again, hard, good, easy
const clampD = (d: number) => Math.min(10, Math.max(1, d));
const initD = (g: Grade) => clampD(W[4] - (g - 3) * W[5]);

/** The chance the learner still remembers an item after `days` with stability `s`. */
export function retrievability(days: number, s: number) {
  return Math.pow(1 + days / (9 * s), -1);
}

function nextMemory(m: ItemMemory | undefined, g: Grade, now: number): Pick<ItemMemory, "s" | "d" | "due" | "reps" | "lapses" | "last"> {
  if (!m) {
    const s = W[g - 1];
    // Wrong on first sight: see it again later today.
    return { s, d: initD(g), last: now, due: now + (g === 1 ? 10 * 60_000 : s * DAY), reps: 1, lapses: g === 1 ? 1 : 0 };
  }
  const t = Math.max(0, (now - m.last) / DAY);
  const r = retrievability(t, m.s);
  const d0 = clampD(m.d - W[6] * (g - 3));
  const d = clampD(W[7] * initD(3) + (1 - W[7]) * d0);
  let s: number;
  if (g === 1) {
    s = Math.min(m.s, W[11] * Math.pow(m.d, -W[12]) * (Math.pow(m.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
  } else {
    const hard = g === 2 ? W[15] : 1;
    const easy = g === 4 ? W[16] : 1;
    s = m.s * (1 + Math.exp(W[8]) * (11 - m.d) * Math.pow(m.s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * hard * easy);
  }
  s = Math.max(0.1, s);
  // At 90% target recall the interval in days equals the stability.
  const due = g === 1 ? now + 10 * 60_000 : now + Math.max(1, Math.round(s)) * DAY;
  return { s, d, last: now, due, reps: m.reps + 1, lapses: m.lapses + (g === 1 ? 1 : 0) };
}

/** How an answer counts: wrong = again; right after hints or slowly = hard; right first time = good; fast = easy. */
export function gradeFor(o: { correct: boolean; firstTry: boolean; hints: number; seconds: number }): Grade {
  if (!o.correct) return 1;
  if (!o.firstTry || o.hints >= 2) return 2;
  if (o.hints === 0 && o.seconds > 0 && o.seconds < 4) return 4;
  return 3;
}

/* ---------------------------------------------------------------------------------------------- */
/* Skills                                                                                           */

export function skillOf(ex: Exercise, lessonSkills?: Skill[]): Skill {
  switch (ex.kind) {
    case "speak":
      return "pronunciation";
    case "spell":
      return "spelling";
    case "write":
      return "writing";
    case "arrange":
      return "grammar";
    case "translate":
      return "vocabulary";
    case "choice":
      return ex.audio ? "listening" : lessonSkills?.includes("reading") && ex.examples?.length ? "reading" : (lessonSkills?.find((s) => s === "grammar" || s === "vocabulary") ?? "vocabulary");
    case "blank":
      return lessonSkills?.includes("grammar") ? "grammar" : "vocabulary";
    default:
      return lessonSkills?.[0] ?? "vocabulary";
  }
}

export const MASTERY = ["Not introduced", "Learning", "Developing", "Nearly mastered", "Mastered", "Needs revision"] as const;
export type MasteryState = (typeof MASTERY)[number];

/** A skill's state, from evidence: enough answers, accuracy, practice on more than one day, and memory decay. */
export function skillState(rec: SkillRecord | undefined, brain: Brain, skill: Skill, now = Date.now()): { state: MasteryState; level: number } {
  if (!rec || rec.n === 0) return { state: "Not introduced", level: 0 };
  let level = rec.n < 5 || rec.ewma < 0.5 ? 1 : rec.ewma < 0.75 ? 2 : rec.ewma < 0.9 || rec.n < 12 || rec.days.length < 2 ? 3 : 4;
  // Memory fades: if most of this skill's items are now likely forgotten, it needs revision.
  const items = Object.values(brain.items).filter((m) => m.skill === skill);
  if (items.length >= 3 && rec.peak >= 3) {
    const avgR = items.reduce((n, m) => n + retrievability((now - m.last) / DAY, m.s), 0) / items.length;
    if (avgR < 0.7) return { state: "Needs revision", level: 5 };
  }
  level = Math.min(level, 4);
  return { state: MASTERY[level], level };
}

/* ---------------------------------------------------------------------------------------------- */
/* Mistake types                                                                                    */

function edits(a: string, b: string) {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 9;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)] as number[]);
  for (let j = 1; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[m][n];
}
const norm = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, " ").replace(/\s+/g, " ").trim();

export const MISTAKE_INFO: Record<MistakeType, { name: string; tip: string }> = {
  spelling: { name: "Spelling slip", tip: "You knew the word; one or two letters were off. Say it slowly and write it once more." },
  order: { name: "Word order", tip: "All the right words, in a different order. Find the subject and the verb first, then build around them." },
  form: { name: "Grammar form", tip: "The right word in the wrong form. Check the ending: tense, plural or agreement." },
  meaning: { name: "Meaning", tip: "A different word or idea. Read the sentence again and ask what it really says." },
  listening: { name: "Listening", tip: "Play it again at a slower speed and listen for the stressed words." },
  pronunciation: { name: "Pronunciation", tip: "Listen to the model, then copy the stressed syllable and the vowel sound." },
  rushed: { name: "Rushed", tip: "That answer came very fast. Take a breath and read every option first." },
};

export function classifyMistake(ex: Exercise, yours: string, correct: string, seconds: number): MistakeType {
  if (ex.kind === "speak") return "pronunciation";
  if (seconds > 0 && seconds < 1.5) return "rushed";
  // Picked answers (not typed) can't be spelling slips: it is the meaning, or what was heard.
  if (ex.kind === "choice" || ex.kind === "multi" || ex.kind === "blank") return ex.kind === "choice" && ex.audio ? "listening" : "meaning";
  const a = norm(yours);
  const b = norm(correct);
  const wa = a.split(" ");
  const wb = b.split(" ");
  if (wa.length > 1 && wa.length === wb.length && [...wa].sort().join(" ") === [...wb].sort().join(" ")) return "order";
  if (a && b && wa.length === wb.length && edits(a, b) <= Math.max(1, Math.floor(b.length / 6))) {
    // Same start, different ending: a form (tense, plural, agreement) rather than a spelling slip.
    const diffAtEnd = wa.some((w, i) => w !== wb[i] && w.length > 2 && wb[i]?.slice(0, 3) === w.slice(0, 3) && edits(w, wb[i]) <= 3 && (w.endsWith("s") !== wb[i].endsWith("s") || w.endsWith("ed") !== wb[i].endsWith("ed") || w.endsWith("ing") !== wb[i].endsWith("ing")));
    return diffAtEnd ? "form" : "spelling";
  }
  if (ex.kind === "spell") return "listening";
  return "meaning";
}

/* ---------------------------------------------------------------------------------------------- */
/* Recording evidence                                                                               */

export type Evidence = {
  itemId: string;
  lessonId: string;
  skill: Skill;
  correct: boolean;
  firstTry: boolean;
  hints: number;
  seconds: number;
  mistake?: MistakeType;
};

export function recordEvidence(e: Evidence, now = Date.now()) {
  const b = load();
  const g = gradeFor(e);
  const prev = b.items[e.itemId];
  const mem = { ...nextMemory(prev, g, now), skill: e.skill, lesson: e.lessonId };
  const rec = b.skills[e.skill] ?? { n: 0, ewma: 0.5, days: [], last: 0, peak: 0 };
  // Only the first answer to a question counts towards mastery; retries count for memory only.
  const counts = e.firstTry;
  const day = new Date(now).toISOString().slice(0, 10);
  const nextRec: SkillRecord = counts
    ? {
        n: rec.n + 1,
        ewma: rec.n === 0 ? (e.correct ? 1 : 0) : rec.ewma * 0.85 + (e.correct ? 0.15 : 0),
        days: rec.days.includes(day) ? rec.days : [...rec.days.slice(-29), day],
        last: now,
        peak: rec.peak,
      }
    : rec;
  const next: Brain = {
    ...b,
    items: { ...b.items, [e.itemId]: mem },
    skills: { ...b.skills, [e.skill]: nextRec },
    mistakes: e.mistake ? { ...b.mistakes, [e.mistake]: (b.mistakes[e.mistake] ?? 0) + 1 } : b.mistakes,
  };
  const st = skillState(nextRec, next, e.skill, now);
  if (st.level <= 4 && st.level > nextRec.peak) next.skills[e.skill] = { ...nextRec, peak: st.level };
  save(next);
}

/** Items due for review now, most forgotten first. */
export function dueItems(b: Brain, now = Date.now()) {
  return Object.entries(b.items)
    .filter(([, m]) => m.due <= now)
    .sort((x, y) => retrievability((now - x[1].last) / DAY, x[1].s) - retrievability((now - y[1].last) / DAY, y[1].s));
}

/** The skill that most needs work: needs revision first, then the lowest accuracy with enough evidence. */
export function weakestSkill(b: Brain): Skill | null {
  const entries = Object.entries(b.skills) as [Skill, SkillRecord][];
  if (!entries.length) return null;
  const revise = entries.find(([k, r]) => skillState(r, b, k).state === "Needs revision");
  if (revise) return revise[0];
  return entries.filter(([, r]) => r.n >= 3).sort((a, z) => a[1].ewma - z[1].ewma)[0]?.[0] ?? null;
}

/* ---------------------------------------------------------------------------------------------- */
/* Hints: four steps, from a nudge to the answer                                                    */

const NUDGE: Partial<Record<Exercise["kind"], string>> = {
  choice: "Read the question again and rule out the options that are clearly wrong first.",
  multi: "More than one answer is right. Check each option on its own: is it true?",
  spell: "Listen again and say the word slowly, sound by sound.",
  blank: "Read the whole sentence, the words after the gap too. What kind of word fits: a verb, a noun, an adjective?",
  arrange: "Find who or what the sentence is about (the subject), then the action (the verb).",
  translate: "Translate the meaning, not word by word. Start with the subject and the verb.",
  speak: "Listen to the model first, then say it slowly and clearly.",
  write: "Plan one sentence for each point you need to make, then join them.",
};

/** Step 3: take away wrong options, or show how the answer starts. */
function narrow(ex: Exercise, answer: string): string {
  const not = (opts: string[], right: string) => {
    const wrong = opts.filter((o) => o !== right).slice(0, Math.max(1, Math.floor((opts.length - 1) / 2)));
    return wrong.length ? `It is not ${wrong.map((w) => `“${w}”`).join(" or ")}.` : "";
  };
  if (ex.kind === "choice") return not(ex.options, ex.options[ex.answer]);
  if (ex.kind === "blank") return not(ex.options, ex.answer);
  if (ex.kind === "multi") return `${ex.answers.length} of the options are right.`;
  if (ex.kind === "arrange") return `It starts: “${ex.answer.slice(0, 2).join(" ")} …”`;
  if (ex.kind === "spell") return `${ex.answer.length} letters, starting with “${ex.answer.slice(0, 2)}”.`;
  if (ex.kind === "translate") {
    const a = ex.accepted[0] ?? answer;
    return `${a.split(/\s+/).length} words, starting with “${a.split(/\s+/).slice(0, 2).join(" ")} …”`;
  }
  return "";
}

export type Hint = { step: 1 | 2 | 3 | 4; title: string; body: string };

/** The hint for a step (1–4). `teach` is the lesson's teaching text, used for the rule and the worked example. */
export function hintFor(ex: Exercise, step: 1 | 2 | 3 | 4, teach: { rule?: string; example?: string }, answer: string): Hint {
  const explanation = "explanation" in ex ? ex.explanation : "";
  if (step === 1) return { step, title: "A nudge", body: NUDGE[ex.kind] ?? "Take it one part at a time." };
  if (step === 2) return { step, title: "The rule", body: teach.rule || explanation.split(/(?<=[.!?])\s/)[0] || "Look back at what this lesson taught." };
  if (step === 3) return { step, title: "Narrow it down", body: narrow(ex, answer) || teach.example || "Look at a sentence like this one that you got right before, and use the same pattern." };
  return { step, title: "The answer, and why", body: `${answer}. ${explanation}`.trim() };
}

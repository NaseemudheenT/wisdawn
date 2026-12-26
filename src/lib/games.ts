import type { LearnerState } from "@/lib/learner-store";
import { dayKey } from "@/lib/dates";
import { weekStart, weekXp } from "@/lib/progress";
import { subjectById } from "@/data/subjects";
import { courseQuestions, practicePool } from "@/components/lesson/practice";
import type { Exercise } from "@/data/types";

/** One Speed Round question: a prompt, its options and the right one. */
export type SpeedQ = { q: string; options: string[]; answer: number; why?: string };

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let k = a.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}

function fromExercise(e: Exercise): SpeedQ | null {
  if (e.kind === "choice") return e.options.length >= 2 ? { q: e.prompt, options: e.options, answer: e.answer, why: e.explanation } : null;
  if (e.kind === "blank") {
    const at = e.options.indexOf(e.answer);
    return at >= 0 ? { q: `${e.before} ___ ${e.after}`.trim(), options: e.options, answer: at } : null;
  }
  return null;
}

/**
 * The questions for a Speed Round in a course: the learner's own finished lessons first (enough of them for a
 * round), otherwise the course's opening lessons, so a new learner can play on day one. Subjects use their lesson
 * checks. Options are shuffled each round with the right answer kept.
 */
export function speedQuestions(s: LearnerState, courseId: string): SpeedQ[] {
  const sub = subjectById(courseId);
  let list: SpeedQ[];
  if (sub) {
    list = sub.units.flatMap((u) => u.lessons.flatMap((l) => l.check.map((c) => ({ q: c.q, options: c.options, answer: c.answer, why: c.why }))));
  } else {
    const mine = practicePool(s, undefined, courseId).map(fromExercise).filter(Boolean) as SpeedQ[];
    list = mine.length >= 12 ? mine : (courseQuestions(courseId).map(fromExercise).filter(Boolean) as SpeedQ[]).slice(0, 80);
  }
  const seen = new Set<string>();
  return shuffle(list.filter((x) => (seen.has(x.q) ? false : (seen.add(x.q), true)))).map((x) => {
    const order = shuffle(x.options.map((_, k) => k));
    return { ...x, options: order.map((k) => x.options[k]), answer: order.indexOf(x.answer) };
  });
}

/** This week's event: one themed challenge for everyone, the same all week, changing every Monday. */
export type WeeklyEvent = { id: string; title: string; goal: string; progress: number; target: number; reward: number; key: string; claimed: boolean; done: boolean; endsIn: string; tone: [string, string] };

const EVENTS = [
  { id: "speed", title: "Speed Week", goal: "Play 5 Speed Rounds", target: 5, tone: ["#ff7a3d", "#ffb35c"] },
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

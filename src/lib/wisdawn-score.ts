/**
 * The Wisdawn Score: one number from 0 to 1000 that sums up how someone is really learning: how much (XP), how
 * steadily (active days and streak), how well (accuracy), whether they keep their daily goal, and how widely (courses
 * and achievements). It rises with real learning, never with time spent scrolling, and a missed day costs only a
 * little, so it motivates without pressure. Pure: computed from the learner's own progress on their device.
 */
import { accuracy, achievements, dailyXpGoal, lastDays, lessonsAcrossCourses, liveStreak, sumDays, today } from "./progress";
import type { LearnerState } from "./learner-store";

export const TIERS = [
  { name: "Starter", at: 0 },
  { name: "Explorer", at: 150 },
  { name: "Achiever", at: 300 },
  { name: "Scholar", at: 450 },
  { name: "Expert", at: 600 },
  { name: "Master", at: 750 },
  { name: "Legend", at: 900 },
] as const;

export type ScorePart = { id: "learning" | "consistency" | "accuracy" | "goals" | "breadth"; label: string; points: number; max: number };
export type WisdawnScore = {
  score: number;
  tier: (typeof TIERS)[number]["name"];
  nextTier: { name: string; at: number } | null;
  /** 0–1 progress from this tier to the next. */
  toNext: number;
  parts: ScorePart[];
  /** The one most useful thing to do next, in plain words. */
  tip: string;
};

const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));

export function wisdawnScore(s: LearnerState): WisdawnScore {
  const month = sumDays(s, 30);
  const streak = liveStreak(s);
  const answered = Object.values(s.days).reduce((a, d) => a + d.answered, 0);
  const acc = accuracy(s);
  const goalDays = lastDays(s, 14).filter((d) => d.met).length;
  const ach = achievements(s);
  const earned = ach.filter((a) => a.earned).length;
  const courses = lessonsAcrossCourses(s).courses;

  const parts: ScorePart[] = [
    { id: "learning", label: "Learning", max: 350, points: Math.round(clamp(350 * (1 - Math.exp(-s.xp / 3000)), 350)) },
    { id: "consistency", label: "Consistency", max: 250, points: Math.round(clamp((month.active / 30) * 170 + (Math.min(streak, 30) / 30) * 80, 250)) },
    { id: "accuracy", label: "Accuracy", max: 200, points: Math.round(clamp(acc * 2 * Math.min(1, answered / 20), 200)) },
    { id: "goals", label: "Daily goals", max: 100, points: Math.round(clamp((goalDays / 14) * 100, 100)) },
    { id: "breadth", label: "Breadth", max: 100, points: Math.round(clamp((ach.length ? (earned / ach.length) * 60 : 0) + (Math.min(courses, 5) / 5) * 40, 100)) },
  ];
  const score = Math.min(1000, parts.reduce((a, p) => a + p.points, 0));
  let i = 0;
  while (i + 1 < TIERS.length && score >= TIERS[i + 1].at) i++;
  const next = TIERS[i + 1] ?? null;
  const toNext = next ? (score - TIERS[i].at) / (next.at - TIERS[i].at) : 1;

  const goal = dailyXpGoal(s.profile);
  const left = Math.max(0, goal - today(s).xp);
  const weakest = [...parts].sort((a, b) => a.points / a.max - b.points / b.max)[0];
  const tip =
    left > 0
      ? `Earn ${left} more XP today to reach your daily goal.`
      : weakest.id === "accuracy"
        ? "Practise your mistakes: accuracy adds up to 200 points."
        : weakest.id === "breadth"
          ? "Try a lesson in a new course to widen your score."
          : weakest.id === "consistency"
            ? streak > 0
              ? `Learn tomorrow to keep your ${streak}-day streak.`
              : "Learn a little every day: steady days raise your score fastest."
            : weakest.id === "goals"
              ? "Meet your daily goal on more days this fortnight."
              : "Finish another lesson to keep your score rising.";

  return { score, tier: TIERS[i].name, nextTier: next ? { name: next.name, at: next.at } : null, toNext, parts, tip };
}

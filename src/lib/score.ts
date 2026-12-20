import type { LearnerState } from "./learner-store";

/**
 * The Wisdawn Score: one number from 0 to 1000 that shows how well someone is learning, built only from what they
 * actually did. Five parts, each with a cap so no single habit can carry the score:
 *   - Knowledge (300): XP earned, with diminishing returns.
 *   - Accuracy (200): share of answers right over the last 30 days (needs at least 20 answers).
 *   - Mastery (200): lessons finished, weighted by their best accuracy.
 *   - Consistency (200): the current streak and how many of the last 30 days were active.
 *   - Breadth (100): words learned and mistakes reviewed again.
 * Shown on Home, the profile and the Wisdawn ID card. It never goes down for a day off by more than the
 * consistency part, so it rewards steady learning, not cramming.
 */
export type ScorePart = { id: "knowledge" | "accuracy" | "mastery" | "consistency" | "breadth"; label: string; points: number; max: number };
export type Score = { total: number; band: string; parts: ScorePart[] };

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function wisdawnScore(s: LearnerState | null | undefined, today = new Date()): Score {
  const st = s ?? null;
  const days = st?.days ?? {};
  const keys = Object.keys(days).sort();
  const cutoff = new Date(today);
  cutoff.setDate(cutoff.getDate() - 30);
  const recent = keys.filter((k) => new Date(k) >= cutoff).map((k) => days[k]);
  const answered = recent.reduce((n, d) => n + (d.answered || 0), 0);
  const correct = recent.reduce((n, d) => n + (d.correct || 0), 0);
  const lessons = Object.values(st?.lessons ?? {});
  const parts: ScorePart[] = [
    { id: "knowledge", label: "Knowledge", max: 300, points: 300 * (1 - Math.exp(-(st?.xp ?? 0) / 4000)) },
    { id: "accuracy", label: "Accuracy", max: 200, points: answered >= 20 ? 200 * clamp((correct / answered - 0.4) / 0.55) : 0 },
    { id: "mastery", label: "Mastery", max: 200, points: 200 * clamp(lessons.reduce((n, l) => n + (l.best || 0) / 100, 0) / 80) },
    { id: "consistency", label: "Consistency", max: 200, points: 100 * clamp((st?.streak ?? 0) / 30) + 100 * clamp(recent.filter((d) => (d.xp || 0) > 0 || (d.lessons || 0) > 0).length / 24) },
    { id: "breadth", label: "Breadth", max: 100, points: 60 * clamp((st?.words?.length ?? 0) / 400) + 40 * clamp((st?.mistakes?.filter((m) => m.seen >= 2).length ?? 0) / 50) },
  ].map((p) => ({ ...p, points: Math.round(p.points) })) as ScorePart[];
  const total = parts.reduce((n, p) => n + p.points, 0);
  const band = total >= 850 ? "Exceptional" : total >= 700 ? "Excellent" : total >= 500 ? "Strong" : total >= 300 ? "Growing" : total >= 100 ? "Started" : "New";
  return { total, band, parts };
}

import { describe, expect, it } from "vitest";
import { TIERS, wisdawnScore } from "@/lib/wisdawn-score";
import type { LearnerState } from "@/lib/learner-store";

const base = (over: Partial<LearnerState> = {}): LearnerState =>
  ({ v: 1, profile: { name: "A", dailyMinutes: 10 }, xp: 0, quills: 0, streak: 0, longestStreak: 0, lastActive: null, freezes: 0, days: {}, lessons: {}, history: [], words: [], mistakes: [], claimed: [], perfect: 0, sound: false, ...over }) as unknown as LearnerState;

describe("Wisdawn Score", () => {
  it("starts at zero with a clear first step", () => {
    const w = wisdawnScore(base());
    expect(w.score).toBe(0);
    expect(w.tier).toBe("Starter");
    expect(w.nextTier).toEqual({ name: "Explorer", at: 150 });
    expect(w.tip).toMatch(/daily goal/);
  });
  it("rises with real learning, stays within 0–1000 and picks the right tier", () => {
    const days: LearnerState["days"] = {};
    const d = new Date();
    for (let i = 0; i < 30; i++) {
      const k = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i);
      const key = `${k.getFullYear()}-${String(k.getMonth() + 1).padStart(2, "0")}-${String(k.getDate()).padStart(2, "0")}`;
      days[key] = { xp: 80, seconds: 900, lessons: 2, correct: 18, answered: 20 };
    }
    const today = Object.keys(days)[0];
    const w = wisdawnScore(base({ xp: 20000, streak: 30, lastActive: today, days }));
    expect(w.score).toBeGreaterThan(600);
    expect(w.score).toBeLessThanOrEqual(1000);
    expect(w.parts.find((p) => p.id === "accuracy")?.points).toBe(180);
    const tier = [...TIERS].reverse().find((t) => w.score >= t.at)!;
    expect(w.tier).toBe(tier.name);
  });
});

import { describe, expect, it } from "vitest";
import { emptyState } from "@/lib/learner-store";
import { wisdawnScore } from "@/lib/score";

describe("Wisdawn Score", () => {
  it("is 0 for a new learner and never above 1000", () => {
    expect(wisdawnScore(emptyState()).total).toBe(0);
    const s = emptyState();
    s.xp = 10_000_000;
    s.streak = 400;
    s.words = Array.from({ length: 5000 }, (_, i) => `w${i}`);
    for (let i = 0; i < 200; i++) s.lessons[`l${i}`] = { best: 100, xp: 10, times: 1, last: "2026-12-01" };
    const d = new Date("2026-12-20");
    for (let i = 0; i < 30; i++) {
      const k = new Date(d.getTime() - i * 864e5).toISOString().slice(0, 10);
      s.days[k] = { xp: 50, seconds: 600, lessons: 2, correct: 95, answered: 100 };
    }
    const sc = wisdawnScore(s, d);
    expect(sc.total).toBeLessThanOrEqual(1000);
    expect(sc.total).toBeGreaterThan(850);
    expect(sc.band).toBe("Exceptional");
  });
  it("needs enough answers before accuracy counts", () => {
    const s = emptyState();
    s.days["2026-12-19"] = { xp: 5, seconds: 60, lessons: 1, correct: 5, answered: 5 };
    expect(wisdawnScore(s, new Date("2026-12-20")).parts.find((p) => p.id === "accuracy")!.points).toBe(0);
  });
});

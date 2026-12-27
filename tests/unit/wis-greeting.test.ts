import { describe, expect, it } from "vitest";
import { wisGreeting } from "@/lib/wis-greeting";
import type { LearnerState } from "@/lib/learner-store";

const s = (over: Partial<LearnerState> = {}) => ({ v: 1, profile: { name: "Tameem Ali", dailyMinutes: 10 }, xp: 0, streak: 0, lastActive: null, freezes: 0, days: {}, lessons: {}, claimed: [], ...over }) as unknown as LearnerState;

describe("Wis greeting", () => {
  it("greets by first name for the time of day", () => {
    expect(wisGreeting(s(), new Date(2026, 11, 27, 8))).toMatch(/^Good morning, Tameem\./);
    expect(wisGreeting(s(), new Date(2026, 11, 27, 19))).toMatch(/^Good evening, Tameem\./);
    expect(wisGreeting(null, new Date(2026, 11, 27, 14))).toBe("Good afternoon. I'm Wis. Ask me anything, or tell me what to open.");
  });
  it("talks about what matters right now", () => {
    const now = new Date(2026, 11, 27, 10);
    expect(wisGreeting(s({ streak: 5, lastActive: "2026-12-26" }), now)).toContain("5-day streak");
    expect(wisGreeting(s({ lastActive: "2026-12-27", days: { "2026-12-27": { xp: 10, seconds: 60, lessons: 1, correct: 3, answered: 4 } } }), now, { weak: "listening" })).toContain("20 XP from today's goal. Want to practise your listening?");
    expect(wisGreeting(s({ lastActive: "2026-12-27", days: { "2026-12-27": { xp: 40, seconds: 60, lessons: 1, correct: 3, answered: 4 } } }), now)).toContain("already hit today's goal");
  });
});

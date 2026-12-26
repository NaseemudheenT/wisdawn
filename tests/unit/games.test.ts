import { describe, expect, it } from "vitest";
import { speedQuestions, weeklyEvent } from "@/lib/games";
import { emptyState } from "@/lib/learner-store";
import { subjectById } from "@/data/subjects";
import { courseQuestions } from "@/components/lesson/practice";

describe("Speed Round questions", () => {
  it("keeps the right answer right after shuffling (subject)", () => {
    const qs = speedQuestions(emptyState(), "space");
    expect(qs.length).toBeGreaterThanOrEqual(3);
    const source = subjectById("space")!.units.flatMap((u) => u.lessons.flatMap((l) => l.check));
    for (const q of qs) {
      const orig = source.find((c) => c.q === q.q)!;
      expect(q.options[q.answer]).toBe(orig.options[orig.answer]);
    }
  });
  it("gives a new learner a round in a language course", () => {
    const qs = speedQuestions(emptyState(), "french");
    expect(qs.length).toBeGreaterThan(5);
    const all = courseQuestions("french");
    for (const q of qs.slice(0, 20)) {
      const e = all.find((x) => (x.kind === "choice" ? x.prompt === q.q : x.kind === "blank" && `${x.before} ___ ${x.after}`.trim() === q.q));
      expect(e).toBeTruthy();
      if (e?.kind === "choice") expect(q.options[q.answer]).toBe(e.options[e.answer]);
      if (e?.kind === "blank") expect(q.options[q.answer]).toBe(e.answer);
    }
  });
});

describe("weekly event", () => {
  it("is the same all week and has real progress", () => {
    const s = emptyState();
    const a = weeklyEvent(s, new Date(2026, 11, 22, 10));
    const b = weeklyEvent(s, new Date(2026, 11, 27, 20));
    expect(a.id).toBe(b.id);
    expect(a.progress).toBe(0);
    expect(a.done).toBe(false);
    const next = weeklyEvent(s, new Date(2026, 11, 29, 10));
    expect(next.key).not.toBe(a.key);
  });
});

describe("badges count every course", () => {
  it("counts language and subject lessons, not practice sessions", async () => {
    const { lessonsAcrossCourses, achievements } = await import("@/lib/progress");
    const s = emptyState();
    const rec = { bestAccuracy: 100, attempts: 1, completedAt: "2026-12-26", xp: 10 } as never;
    s.lessons = { "de-1-1": rec, "practice-german-mixed": rec };
    s.claimed = ["act:subject-space-planets", "act:subject-maths-ratio"];
    const all = lessonsAcrossCourses(s);
    expect(all.count).toBe(3);
    expect(all.courses).toBe(3);
    const a = achievements(s);
    expect(a.find((x) => x.id === "first")?.earned).toBe(true);
    expect(a.find((x) => x.id === "explorer")?.earned).toBe(true);
    expect(a.find((x) => x.id === "speed1")?.earned).toBe(false);
  });
});

describe("language Speed Rounds", () => {
  it("never asks a listening question without its sound", () => {
    for (const id of ["english", "french", "german", "japanese"]) {
      const quiet = speedQuestions(emptyState(), id, false);
      expect(quiet.some((q) => q.q === "What do you hear?")).toBe(false);
      const loud = speedQuestions(emptyState(), id, true);
      for (const q of loud.filter((x) => x.q === "What do you hear?")) expect(q.audio).toBeTruthy();
    }
  });
  it("gives every world language a full round of its own words", () => {
    const qs = speedQuestions(emptyState(), "german");
    expect(qs.length).toBeGreaterThanOrEqual(24);
    const tschuss = qs.find((q) => q.q === 'How do you say "Bye"?');
    expect(tschuss && tschuss.options[tschuss.answer]).toBe("Tschüss");
  });
});

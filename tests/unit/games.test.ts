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

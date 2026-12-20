import { describe, expect, it } from "vitest";
import { WORLD_LANGUAGES, worldCourses } from "@/data/world-languages";
import { shortCourses } from "@/data/short-courses";
import { courses } from "@/lib/courses";

describe("world language courses", () => {
  it("every language has a course entry, a short course and a lesson route key", () => {
    for (const L of WORLD_LANGUAGES) {
      expect(courses.find((c) => c.id === L.id)?.href).toBe(`/languages/${L.id}`);
      expect(shortCourses[L.key]).toBe(worldCourses[L.key]);
    }
  });
  it("every lesson and review is playable: answers exist, options are distinct, nothing is empty", () => {
    let n = 0;
    for (const L of WORLD_LANGUAGES) {
      const c = worldCourses[L.key];
      expect(c.list.length).toBe(4);
      for (const ref of c.list) {
        const l = c.get(ref.id);
        expect(l, `${L.name} ${ref.id}`).not.toBeNull();
        for (const e of l!.exercises) {
          n++;
          if (e.kind === "choice") {
            expect(e.answer, `${L.name}: ${e.prompt}`).toBeGreaterThanOrEqual(0);
            expect(new Set(e.options).size, `${L.name}: ${e.prompt} ${e.options.join("|")}`).toBe(e.options.length);
          }
          if (e.kind === "translate") expect(e.accepted.length).toBeGreaterThan(0);
          if (e.kind === "speak") expect(e.target.trim()).not.toBe("");
        }
      }
    }
    expect(n).toBeGreaterThan(400);
  });
});

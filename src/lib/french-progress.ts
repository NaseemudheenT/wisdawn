import { frenchCourse, frenchUnits, type FrenchLessonRef } from "@/data/french";
import type { ProgressStatus, Unit } from "@/data/types";
import type { LearnerState } from "./learner-store";
import { PASS_MARK } from "./progress";

/** Finished with evidence: a unit review must be passed, not just tried. */
export function frenchDone(state: LearnerState, l: FrenchLessonRef) {
  const r = state.lessons[l.id];
  if (!r) return false;
  return l.kind === "exam" ? r.best >= PASS_MARK : true;
}

/** French lessons open one at a time, in order; finished ones stay open to revisit. */
export function frenchStates(state: LearnerState): Map<string, ProgressStatus> {
  const map = new Map<string, ProgressStatus>();
  const current = frenchCourse.findIndex((l) => !frenchDone(state, l));
  frenchCourse.forEach((l, i) => {
    if (frenchDone(state, l)) map.set(l.id, "done");
    else if (i === current) map.set(l.id, "current");
    else map.set(l.id, "locked");
  });
  return map;
}

export function frenchCurrent(state: LearnerState) {
  const states = frenchStates(state);
  return frenchCourse.find((l) => states.get(l.id) === "current") ?? null;
}

/** The French units in the same shape as the English path, so they share its design. */
export function frenchPath(state: LearnerState): Unit[] {
  const states = frenchStates(state);
  return frenchUnits.map((u) => {
    const lessons = frenchCourse
      .filter((l) => l.unit === u.number)
      .map((l) => ({ ...l, status: states.get(l.id) ?? "locked" }));
    const done = lessons.filter((l) => l.status === "done").length;
    const status: ProgressStatus =
      done === lessons.length
        ? "done"
        : lessons.some((l) => l.status === "current")
          ? "current"
          : "locked";
    return {
      id: `fr-unit-${u.number}`,
      levelId: "a1",
      ready: true,
      number: u.number,
      title: u.title,
      summary: u.summary,
      covers: u.covers,
      status,
      progress: Math.round((done / lessons.length) * 100),
      chapters: [
        { id: `fr-unit-${u.number}-lessons`, title: "Lessons", lessons },
      ],
      milestone: `Pass the Unit ${u.number} review`,
    };
  });
}

export function frenchTotals(state: LearnerState) {
  const done = frenchCourse.filter((l) => frenchDone(state, l)).length;
  return {
    done,
    total: frenchCourse.length,
    percent: Math.round((done / frenchCourse.length) * 100),
  };
}

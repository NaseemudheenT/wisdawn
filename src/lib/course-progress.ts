import type { CourseLessonRef, ShortCourse } from "@/data/content/lang-course";
import type { ProgressStatus, Unit } from "@/data/types";
import type { LearnerState } from "./learner-store";
import { PASS_MARK } from "./progress";

/** Finished with evidence: a unit review must be passed, not just tried. */
export function courseDone(state: LearnerState, l: CourseLessonRef) {
  const r = state.lessons[l.id];
  if (!r) return false;
  return l.kind === "exam" ? r.best >= PASS_MARK : true;
}

/** Lessons open one at a time, in order; finished ones stay open to revisit. */
export function courseStates(
  c: ShortCourse,
  state: LearnerState,
): Map<string, ProgressStatus> {
  const map = new Map<string, ProgressStatus>();
  const current = c.list.findIndex((l) => !courseDone(state, l));
  c.list.forEach((l, i) =>
    map.set(
      l.id,
      courseDone(state, l) ? "done" : i === current ? "current" : "locked",
    ),
  );
  return map;
}

export function courseCurrent(c: ShortCourse, state: LearnerState) {
  const states = courseStates(c, state);
  return c.list.find((l) => states.get(l.id) === "current") ?? null;
}

/** The units in the same shape as the English path, so they share its design. */
export function coursePath(c: ShortCourse, state: LearnerState): Unit[] {
  const states = courseStates(c, state);
  return c.units.map((u) => {
    const lessons = c.list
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
      id: `${c.key}-unit-${u.number}`,
      levelId: "a1",
      ready: true,
      number: u.number,
      title: u.title,
      summary: u.summary,
      covers: u.covers,
      status,
      progress: Math.round((done / lessons.length) * 100),
      chapters: [
        { id: `${c.key}-unit-${u.number}-lessons`, title: "Lessons", lessons },
      ],
      milestone: `Pass the Unit ${u.number} review`,
    };
  });
}

export function courseTotals(c: ShortCourse, state: LearnerState) {
  const done = c.list.filter((l) => courseDone(state, l)).length;
  return {
    done,
    total: c.list.length,
    percent: Math.round((done / c.list.length) * 100),
  };
}

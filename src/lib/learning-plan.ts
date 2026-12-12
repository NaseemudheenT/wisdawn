import { units as englishUnits } from "@/data/curriculum";
import { getLessonContent } from "@/data/lessons";
import { shortCourses } from "@/data/short-courses";
import { CHESS_COURSE } from "@/data/chess-lessons";
import type { LessonBrief } from "@/data/types";
import { courseDone, courseStates } from "./course-progress";
import type { LearnerState } from "./learner-store";
import { course, currentLesson, isDone, lessonStates } from "./progress";

/**
 * The learning plan: for any course, what you are learning now, what comes next, a schedule for the
 * days ahead and why each step matters. Built only from the learner's own progress and the course data.
 */
export type PlanCourseId = "english" | "fr" | "es" | "code" | "chess";

export type PlanStep = {
  id: string;
  title: string;
  minutes: number;
  href: string;
  learn?: string;
  why?: string;
  where?: string;
  /** Finished already (shown ticked). */
  done: boolean;
  /** The lesson to do next. */
  current: boolean;
  exam: boolean;
};

export type PlanUnit = { key: string; number: number; title: string; summary?: string; milestone?: string; status: "done" | "current" | "locked"; progress: number };

export type Plan = {
  id: PlanCourseId;
  started: boolean;
  unit: PlanUnit | null;
  covers: string[];
  steps: PlanStep[];
  units: PlanUnit[];
  doneCount: number;
  total: number;
};

const brief = (b?: LessonBrief) => ({ learn: b?.learn, why: b?.why, where: b?.where });

function englishPlan(s: LearnerState, ahead: number): Plan {
  const next = currentLesson(s);
  const states = lessonStates(s);
  const ready = course.filter((l) => l.ready);
  const doneCount = ready.filter((l) => isDone(s, l)).length;
  const started = Object.keys(s.lessons).some((id) => course.some((l) => l.id === id));
  const from = next ? next.index : 0;
  const steps: PlanStep[] = course
    .slice(from, from + ahead)
    .filter((l) => l.ready)
    .map((l, i) => {
      const c = i < 3 ? getLessonContent(l.id) : null;
      return {
        id: l.id,
        title: l.title,
        minutes: l.minutes ?? 5,
        href: `/lesson/${l.id}`,
        ...brief(c?.brief),
        why: c?.brief?.why ?? (c?.canDo ? `You will be able to ${c.canDo}.` : undefined),
        done: states.get(l.id) === "done",
        current: next?.id === l.id,
        exam: l.kind === "exam",
      };
    });
  const levelId = next?.unit.levelId ?? "pre-a1";
  const units = englishUnits
    .filter((u) => u.levelId === levelId)
    .map((u): PlanUnit => {
      const ls = course.filter((l) => l.unit.id === u.id);
      const d = ls.filter((l) => isDone(s, l)).length;
      const status = d === ls.length && ls.length ? "done" : next?.unit.id === u.id ? "current" : "locked";
      return { key: u.id, number: u.number, title: u.title, summary: u.summary, milestone: u.milestone, status, progress: ls.length ? Math.round((d / ls.length) * 100) : 0 };
    });
  const unit = units.find((u) => u.status === "current") ?? null;
  return { id: "english", started, unit, covers: next?.unit.covers ?? [], steps, units, doneCount, total: ready.length };
}

function shortPlan(key: "fr" | "es" | "code", s: LearnerState, ahead: number): Plan {
  const c = shortCourses[key];
  const states = courseStates(c, s);
  const at = c.list.findIndex((l) => states.get(l.id) === "current");
  const doneCount = c.list.filter((l) => courseDone(s, l)).length;
  const from = at < 0 ? c.list.length : at;
  const steps: PlanStep[] = c.list.slice(from, from + ahead).map((l, i) => {
    const content = i < 3 ? c.get(l.id) : null;
    return {
      id: l.id,
      title: l.title,
      minutes: l.minutes ?? 5,
      href: `/lesson/${key}/${l.id}`,
      ...brief(content?.brief),
      done: states.get(l.id) === "done",
      current: states.get(l.id) === "current",
      exam: l.kind === "exam",
    };
  });
  const units = c.units.map((u): PlanUnit => {
    const ls = c.list.filter((l) => l.unit === u.number);
    const d = ls.filter((l) => courseDone(s, l)).length;
    const status = d === ls.length ? "done" : ls.some((l) => states.get(l.id) === "current") ? "current" : "locked";
    return { key: `${key}-${u.number}`, number: u.number, title: u.title, summary: u.summary, status, progress: Math.round((d / Math.max(1, ls.length)) * 100) };
  });
  const unit = units.find((u) => u.status === "current") ?? null;
  const covers = c.units.find((u) => `${key}-${u.number}` === unit?.key)?.covers ?? [];
  return { id: key, started: doneCount > 0, unit, covers, steps, units, doneCount, total: c.list.length };
}

function chessPlan(done: string[], ahead: number): Plan {
  const at = CHESS_COURSE.findIndex((l) => !done.includes(l.id));
  const from = at < 0 ? CHESS_COURSE.length : at;
  const steps: PlanStep[] = CHESS_COURSE.slice(from, from + ahead).map((l, i) => ({
    id: l.id,
    title: l.title,
    minutes: 2 + Math.ceil(l.steps.length / 2),
    href: `/chess?lesson=${l.id}`,
    learn: l.goal,
    why: l.steps.find((st) => st.kind === "show")?.say,
    done: false,
    current: i === 0,
    exam: false,
  }));
  // Chess is taught in four stages of lessons.
  const stages: [string, number, number][] = [
    ["The board and the pieces", 0, 7],
    ["Check, mate and castling", 7, 10],
    ["Opening and tactics", 10, 12],
    ["Mates and endgames", 12, CHESS_COURSE.length],
  ];
  const units = stages.map(([title, a, b], i): PlanUnit => {
    const ls = CHESS_COURSE.slice(a, b);
    const d = ls.filter((l) => done.includes(l.id)).length;
    const status = d === ls.length ? "done" : from >= a && from < b ? "current" : "locked";
    return { key: `chess-${i}`, number: i + 1, title, status, progress: Math.round((d / Math.max(1, ls.length)) * 100) };
  });
  return { id: "chess", started: done.length > 0, unit: units.find((u) => u.status === "current") ?? null, covers: [], steps, units, doneCount: done.length, total: CHESS_COURSE.length };
}

export function readChessDone(): string[] {
  try {
    return JSON.parse(localStorage.getItem("wisdawn-chess-course") ?? "[]") as string[];
  } catch {
    return [];
  }
}

export function buildPlan(id: PlanCourseId, s: LearnerState, chessDone: string[], ahead = 7): Plan {
  if (id === "english") return englishPlan(s, ahead);
  if (id === "chess") return chessPlan(chessDone, ahead);
  return shortPlan(id, s, ahead);
}

/** Lay the coming lessons out over the days ahead, at the learner's own pace. */
export function schedule(steps: PlanStep[], dailyMinutes: number, start: Date) {
  const days: { label: string; date: Date; steps: PlanStep[] }[] = [];
  let day = 0;
  let used = 0;
  for (const st of steps.filter((x) => !x.done)) {
    if (used > 0 && used + st.minutes > Math.max(dailyMinutes, st.minutes)) {
      day += 1;
      used = 0;
    }
    if (day > 6) break;
    if (!days[day]) {
      const d = new Date(start);
      d.setDate(start.getDate() + day);
      const label = day === 0 ? "Today" : day === 1 ? "Tomorrow" : d.toLocaleDateString(undefined, { weekday: "long" });
      days[day] = { label, date: d, steps: [] };
    }
    days[day].steps.push(st);
    used += st.minutes;
  }
  return days.filter(Boolean);
}

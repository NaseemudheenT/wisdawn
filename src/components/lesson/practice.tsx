"use client";

import Link from "next/link";
import { useMemo } from "react";
import { getLessonContent } from "@/data/lessons";
import type { Exercise, Skill } from "@/data/types";
import type { LearnerState } from "@/lib/learner-store";
import { dayKey } from "@/lib/dates";
import { readLearner, useLearner } from "@/lib/learner-store";

function readLearnerSafe() {
  return typeof window === "undefined" ? null : readLearner();
}
import { course } from "@/lib/progress";
import { shuffle } from "@/data/content/builders";
import { LessonPlayer } from "./player";
import { french } from "@/data/french";
import { spanish } from "@/data/spanish";
import { coding } from "@/data/coding";
import type { ShortCourse } from "@/data/content/lang-course";
import { learnHref, useActiveCourse } from "@/lib/active-course";

const fits: Record<Skill, (e: Exercise) => boolean> = {
  vocabulary: (e) => e.kind === "choice" || e.kind === "multi",
  grammar: (e) => e.kind === "blank" || e.kind === "arrange",
  spelling: (e) => e.kind === "spell",
  reading: (e) => (e.kind === "choice" && !e.audio) || e.kind === "arrange",
  listening: (e) => (e.kind === "choice" && Boolean(e.audio)) || e.kind === "spell",
  pronunciation: (e) => e.kind === "speak" || (e.kind === "choice" && Boolean(e.audio)),
  speaking: (e) => e.kind === "speak",
  writing: (e) => e.kind === "write" || e.kind === "arrange",
};

const SHORT: Record<string, ShortCourse> = { french, spanish, coding };

export const labFits = (skill: Skill, e: Exercise) => fits[skill](e);

/** Every question of a course (finished or not), used to know which labs a course has at all. */
export function courseQuestions(courseId: string): Exercise[] {
  const c = SHORT[courseId];
  const all = c ? c.list.flatMap((l) => c.get(l.id)?.exercises ?? []) : course.flatMap((l) => getLessonContent(l.id)?.exercises ?? []);
  return all.filter((e) => !["teach", "rule", "pitfall", "write"].includes(e.kind));
}

/** Questions you can practise in a course: drawn only from that course's lessons you have finished. */
export function practicePool(s: LearnerState, skill?: Skill, courseId = "english"): Exercise[] {
  const c = SHORT[courseId];
  const all = (
    c
      ? c.list.filter((l) => s.lessons[l.id]).flatMap((l) => c.get(l.id)?.exercises ?? [])
      : course.filter((l) => s.lessons[l.id]).flatMap((l) => getLessonContent(l.id)?.exercises ?? [])
  ).filter((e) => !["teach", "rule", "pitfall"].includes(e.kind));
  if (!skill) return all.filter((e) => e.kind !== "write");
  return all.filter(fits[skill]);
}

/** The voice, home page and style of a course's practice lesson. */
function courseExtra(courseId: string) {
  const c = SHORT[courseId];
  return c ? { lang: c.lang, home: c.home, ...(c.code ? { style: "code" as const } : {}) } : {};
}

/** A ten-question practice session drawn from lessons you have finished. */
export function PracticeSession({ skill, title = "Practice session" }: { skill?: Skill; title?: string }) {
  const s = useLearner();
  const active = useActiveCourse();
  const courseId = active.id === "chess" ? "english" : active.id;
  const count = s?.history.length ?? 0;
  const ready = s !== null;
  // Fixed for the session: a new set is drawn only after the session is recorded.
  const exercises = useMemo(() => {
    const state = readLearnerSafe();
    if (!state) return [];
    return shuffle(practicePool(state, skill, courseId), `${dayKey()}-${count}-${courseId}-${skill ?? "mixed"}`)
      .slice(0, 10)
      .map((e, i) => ({ ...e, id: `practice-${i}` }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recompute once the store has loaded
  }, [count, skill, ready, courseId]);

  if (!s) return <div className="grid min-h-dvh place-items-center" aria-busy="true"><span className="size-10 animate-spin rounded-full border-4 border-ink border-t-transparent" /></div>;
  if (!exercises.length) {
    return (
      <main id="main" className="mx-auto grid min-h-dvh max-w-md place-items-center px-5 text-center">
        <div>
          <p className="font-display text-h1 font-[700]">Nothing to practise yet</p>
          <p className="mt-2 text-fg-2">Practice uses questions from lessons you have finished. Do a few more lessons and come back.</p>
          <Link href={learnHref(active)} className="mt-6 inline-flex h-12 items-center rounded-xl bg-brand px-6 font-bold text-white glow">
            Go to lessons
          </Link>
        </div>
      </main>
    );
  }
  return (
    <LessonPlayer
      lesson={{
        id: `practice-${courseId}-${skill ?? "mixed"}`,
        title: courseId === "english" ? title : `${active.name}: ${title}`,
        unitId: "practice",
        levelId: "pre-a1",
        objective: `Mixed questions from your finished ${active.name} lessons.`,
        exercises,
        ...courseExtra(courseId),
      }}
    />
  );
}

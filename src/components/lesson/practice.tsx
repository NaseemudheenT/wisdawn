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

/** Questions you can practise: drawn only from lessons you have finished. */
export function practicePool(s: LearnerState, skill?: Skill): Exercise[] {
  const done = course.filter((l) => s.lessons[l.id]);
  const all = done.flatMap((l) => getLessonContent(l.id)?.exercises ?? []).filter((e) => e.kind !== "teach");
  if (!skill) return all.filter((e) => e.kind !== "write");
  return all.filter(fits[skill]);
}

/** A ten-question practice session drawn from lessons you have finished. */
export function PracticeSession({ skill, title = "Practice session" }: { skill?: Skill; title?: string }) {
  const s = useLearner();
  const count = s?.history.length ?? 0;
  const ready = s !== null;
  // Fixed for the session: a new set is drawn only after the session is recorded.
  const exercises = useMemo(() => {
    const state = readLearnerSafe();
    if (!state) return [];
    return shuffle(practicePool(state, skill), `${dayKey()}-${count}-${skill ?? "mixed"}`)
      .slice(0, 10)
      .map((e, i) => ({ ...e, id: `practice-${i}` }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recompute once the store has loaded
  }, [count, skill, ready]);

  if (!s) return <div className="grid min-h-dvh place-items-center" aria-busy="true"><span className="size-10 animate-spin rounded-full border-4 border-ink border-t-transparent" /></div>;
  if (!exercises.length) {
    return (
      <main id="main" className="mx-auto grid min-h-dvh max-w-md place-items-center px-5 text-center">
        <div>
          <p className="font-display text-h1 font-[700]">Nothing to practise yet</p>
          <p className="mt-2 text-fg-2">Practice uses questions from lessons you have finished. Do a few more lessons and come back.</p>
          <Link href="/learn" className="mt-6 inline-flex h-12 items-center rounded-xl bg-brand px-6 font-bold text-white glow">
            Go to lessons
          </Link>
        </div>
      </main>
    );
  }
  return (
    <LessonPlayer
      lesson={{ id: `practice-${skill ?? "mixed"}`, title, unitId: "practice", levelId: "pre-a1", objective: "Mixed questions from your finished lessons.", exercises }}
    />
  );
}

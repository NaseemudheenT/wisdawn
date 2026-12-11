"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { LessonContent } from "@/data/types";
import { useLearner } from "@/lib/learner-store";
import { currentLesson, lessonStates } from "@/lib/progress";
import { LockedState } from "@/components/ui/states";
import { LessonPlayer } from "./player";

/** Opens a lesson only when the learner has reached it; otherwise points to their current lesson. */
export function LessonGate({ lesson, unitLabel }: { lesson: LessonContent; unitLabel: string }) {
  const state = useLearner();
  const router = useRouter();
  const missingProfile = state !== null && !state.profile;

  useEffect(() => {
    if (missingProfile) router.replace("/setup");
  }, [missingProfile, router]);

  if (!state || missingProfile) {
    return <div className="grid min-h-dvh place-items-center" aria-busy="true"><span className="size-10 animate-spin rounded-full border-4 border-ink border-t-transparent" /></div>;
  }

  const status = lessonStates(state).get(lesson.id);
  if (status === "locked") {
    const now = currentLesson(state);
    return (
      <main id="main" className="mx-auto grid min-h-dvh max-w-xl place-items-center px-5">
        <LockedState
          className="w-full"
          title={`“${lesson.title}” is locked`}
          body="Lessons open in order, so each one builds on the last."
          requirement={`Finish the lessons before it in ${unitLabel}`}
          action={now ? { label: "Go to your next lesson", href: `/lesson/${now.id}` } : { label: "Back to your course", href: "/learn" }}
        />
      </main>
    );
  }
  return <LessonPlayer lesson={lesson} />;
}

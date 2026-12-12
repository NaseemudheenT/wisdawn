"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { shortCourses } from "@/data/short-courses";
import { useLearner } from "@/lib/learner-store";
import { courseCurrent, courseStates } from "@/lib/course-progress";
import { LockedState } from "@/components/ui/states";
import { LessonPlayer } from "@/components/lesson/player";

/** Opens a lesson of a short course only when the learner has reached it. */
export function CourseGate({
  courseKey,
  lessonId,
  unitLabel,
}: {
  courseKey: string;
  lessonId: string;
  unitLabel: string;
}) {
  const state = useLearner();
  const router = useRouter();
  const missingProfile = state !== null && !state.profile;
  const c = shortCourses[courseKey];
  const lesson = c?.get(lessonId) ?? null;

  useEffect(() => {
    if (missingProfile) router.replace("/setup");
  }, [missingProfile, router]);

  if (!state || missingProfile || !c || !lesson) {
    return (
      <div className="grid min-h-dvh place-items-center" aria-busy="true">
        <span className="size-10 animate-spin rounded-full border-4 border-ink border-t-transparent" />
      </div>
    );
  }

  if (courseStates(c, state).get(lesson.id) === "locked") {
    const now = courseCurrent(c, state);
    return (
      <main
        id="main"
        className="mx-auto grid min-h-dvh max-w-xl place-items-center px-5"
      >
        <LockedState
          className="w-full"
          title={`“${lesson.title}” is locked`}
          body={`${c.name} lessons open one at a time, so each one builds on the last.`}
          requirement={`Finish the lessons before it in ${unitLabel}`}
          action={
            now
              ? {
                  label: "Go to your next lesson",
                  href: `/lesson/${c.key}/${now.id}`,
                }
              : { label: `Back to ${c.name}`, href: c.home }
          }
        />
      </main>
    );
  }
  return <LessonPlayer lesson={lesson} />;
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { LessonContent } from "@/data/types";
import { useLearner } from "@/lib/learner-store";
import { frenchCurrent, frenchStates } from "@/lib/french-progress";
import { LockedState } from "@/components/ui/states";
import { LessonPlayer } from "@/components/lesson/player";

/** Opens a French lesson only when the learner has reached it. */
export function FrenchGate({
  lesson,
  unitLabel,
}: {
  lesson: LessonContent;
  unitLabel: string;
}) {
  const state = useLearner();
  const router = useRouter();
  const missingProfile = state !== null && !state.profile;

  useEffect(() => {
    if (missingProfile) router.replace("/setup");
  }, [missingProfile, router]);

  if (!state || missingProfile) {
    return (
      <div className="grid min-h-dvh place-items-center" aria-busy="true">
        <span className="size-10 animate-spin rounded-full border-4 border-ink border-t-transparent" />
      </div>
    );
  }

  if (frenchStates(state).get(lesson.id) === "locked") {
    const now = frenchCurrent(state);
    return (
      <main
        id="main"
        className="mx-auto grid min-h-dvh max-w-xl place-items-center px-5"
      >
        <LockedState
          className="w-full"
          title={`“${lesson.title}” is locked`}
          body="French lessons open one at a time, so each one builds on the last."
          requirement={`Finish the lessons before it in ${unitLabel}`}
          action={
            now
              ? {
                  label: "Go to your next lesson",
                  href: `/lesson/fr/${now.id}`,
                }
              : { label: "Back to French", href: "/french" }
          }
        />
      </main>
    );
  }
  return <LessonPlayer lesson={lesson} />;
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLearner } from "@/lib/learner-store";
import { myCourseIds } from "@/lib/my-courses";
import { courses } from "@/lib/courses";
import { learnHref, readActiveCourseId } from "@/lib/active-course";

/**
 * /learn is the English course. A learner who isn't taking English (who arrived here from a shortcut, a reminder
 * or an old link) goes straight to their own course's page instead of seeing English.
 */
export function LearnRedirect() {
  const router = useRouter();
  const s = useLearner();
  useEffect(() => {
    if (!s?.profile) return;
    const mine = myCourseIds(s.profile);
    if (mine.includes("english")) return;
    const stored = readActiveCourseId();
    const id = stored && mine.includes(stored) ? stored : mine[0];
    const c = courses.find((x) => x.id === id);
    if (c && learnHref(c) !== "/learn") router.replace(learnHref(c));
  }, [s, router]);
  return null;
}

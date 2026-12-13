"use client";

import { courses, type Course } from "./courses";
import { readLearner, updateProfile, type Profile } from "./learner-store";

/**
 * The learner's own courses, the Duolingo way: only the courses they chose appear in the app
 * (switcher, Control Center, Learn). Others are one tap away under "Add a course".
 * Learners who set up before course choice existed keep every course, so nothing disappears on them.
 */
export function myCourseIds(profile: Profile | null | undefined): string[] {
  const live = courses.filter((c) => c.live).map((c) => c.id);
  const mine = profile?.courses?.filter((id) => live.includes(id));
  return mine && mine.length ? mine : live;
}

export function myCourses(profile: Profile | null | undefined): Course[] {
  const ids = myCourseIds(profile);
  return ids.map((id) => courses.find((c) => c.id === id)).filter((c): c is Course => Boolean(c));
}

export function otherCourses(profile: Profile | null | undefined): Course[] {
  const ids = myCourseIds(profile);
  return courses.filter((c) => c.live && !ids.includes(c.id));
}

export function addCourse(id: string) {
  const p = readLearner().profile;
  if (!p) return;
  const ids = myCourseIds(p);
  if (!ids.includes(id)) updateProfile({ courses: [...ids, id] });
}

export function removeCourse(id: string) {
  const p = readLearner().profile;
  if (!p) return;
  const ids = myCourseIds(p).filter((x) => x !== id);
  if (ids.length) updateProfile({ courses: ids });
}

/** Where a course starts. */
export const courseHome = (c: Course) => c.href ?? "/learn";

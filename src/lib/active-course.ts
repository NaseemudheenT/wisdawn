"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { courses, type Course } from "./courses";
import { useLearner } from "./learner-store";
import { myCourseIds } from "./my-courses";

/**
 * The course the learner is studying right now. Choosing a course in the menu makes it the active course,
 * and the whole app follows it: Home's Continue card and plan, the Learn tab, Practice and its labs, the
 * background place and the Control Center's View. Pages that belong to one course (a French lesson, the chess
 * board) always show their own course.
 */
const KEY = "wisdawn-course";
const subs = new Set<() => void>();

export function readActiveCourseId(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setActiveCourse(id: string) {
  try {
    localStorage.setItem(KEY, id);
  } catch {}
  subs.forEach((f) => f());
}

/** The course a page belongs to by its address, or null for pages shared by every course. */
export function courseOfPath(pathname: string): string | null {
  const sub = /^\/subjects\/([a-z]+)/.exec(pathname)?.[1];
  if (sub && courses.some((c) => c.id === sub)) return sub;
  if (pathname.startsWith("/explore/ocean")) return "oceans";
  if (pathname.startsWith("/explore/space")) return "space";
  if (pathname.startsWith("/chess")) return "chess";
  if (pathname.startsWith("/french") || pathname.startsWith("/lesson/fr/")) return "french";
  if (pathname.startsWith("/spanish") || pathname.startsWith("/lesson/es/")) return "spanish";
  if (pathname.startsWith("/coding") || pathname.startsWith("/lesson/code/")) return "coding";
  if (pathname === "/learn" || pathname.startsWith("/learn/") || pathname.startsWith("/lesson/") || pathname.startsWith("/placement")) return "english";
  return null;
}

/** Where each course is learnt (the Learn tab goes here). */
export const learnHref = (c: Course) => c.href ?? "/learn";

export function useActiveCourse(): Course {
  const pathname = usePathname();
  const s = useLearner();
  const stored = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    readActiveCourseId,
    () => null,
  );
  const mine = myCourseIds(s?.profile);
  const byPath = courseOfPath(pathname);
  const id = byPath ?? (stored && mine.includes(stored) ? stored : (mine[0] ?? "english"));
  return courses.find((c) => c.id === id) ?? courses[0];
}

/** Ask the shell to switch course with its transition (the overlay does the switch and the navigation). */
export function switchCourse(id: string, to?: string) {
  window.dispatchEvent(new CustomEvent("wisdawn:switch-course", { detail: { id, to } }));
}

/** Today's number (local days since 1970), so places can change day by day. */
const daySubs = new Set<() => void>();
const dayNow = () => {
  const d = new Date();
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
};
export function useDayNumber() {
  return useSyncExternalStore(
    (f) => {
      daySubs.add(f);
      const t = window.setInterval(f, 60000);
      return () => {
        daySubs.delete(f);
        window.clearInterval(t);
      };
    },
    dayNow,
    () => 0,
  );
}

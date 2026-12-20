"use client";

/**
 * A revision plan from the syllabus: the topics of a subject that aren't revised yet, spread one a day from
 * tomorrow until the day before its exam (weakest first: not started before studied), each as a planner reminder
 * at 6 pm. If there are more topics than days, the last days take two or three.
 */
import { addPlan, dayKeyOf } from "./planner";
import { syllabus } from "./syllabus";

export function makeRevisionPlan(subjectId: string, now = new Date()): number {
  const sub = syllabus.get()?.subjects.find((x) => x.id === subjectId);
  if (!sub?.exam) return 0;
  const [y, m, d] = sub.exam.split("-").map(Number);
  const exam = new Date(y, m - 1, d);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const days = Math.round((exam.getTime() - start.getTime()) / 86400000);
  const topics = [...sub.topics.filter((t) => t.state === "todo"), ...sub.topics.filter((t) => t.state === "studied")];
  if (days < 1 || !topics.length) return 0;
  topics.forEach((t, i) => {
    const day = Math.min(days - 1, Math.floor((i * days) / topics.length));
    const on = new Date(start.getFullYear(), start.getMonth(), start.getDate() + day);
    addPlan({ kind: "reminder", title: `Revise: ${t.name}`, subject: sub.name, date: dayKeyOf(on), time: "18:00", remind: 0 });
  });
  return topics.length;
}

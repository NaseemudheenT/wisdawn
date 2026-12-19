import { subjectById, subjectLessonKey } from "@/data/subjects";
import { courseCurrent } from "./course-progress";
import { french } from "@/data/french";
import { spanish } from "@/data/spanish";
import { coding } from "@/data/coding";
import type { LearnerState } from "./learner-store";

/** What comes next in a course that isn't English (English uses its own lesson path). */
export function courseNext(id: string, s: LearnerState): { href: string; title: string; sub: string; done: number; total?: number } | null {
  if (id === "chess") return { href: "/chess", title: "Chess", sub: "Lessons, puzzles and games at the royal court", done: 1 };
  const sub = subjectById(id);
  if (sub) {
    const all = sub.units.flatMap((u) => u.lessons.map((l) => ({ l, u })));
    const isDone = (lid: string) => s.claimed.includes(`act:${subjectLessonKey(lid)}`);
    const done = all.filter((x) => isDone(x.l.id)).length;
    const nx = all.find((x) => !isDone(x.l.id));
    if (!nx) return { href: `/subjects/${id}`, title: `${sub.name} complete`, sub: `Course complete: ${all.length} lessons and a project`, done, total: all.length };
    return { href: `/subjects/${id}/${nx.l.id}`, title: nx.l.title, sub: `${nx.l.title}, ${nx.u.title} · ${done}/${all.length} done`, done, total: all.length };
  }
  const c = id === "french" ? french : id === "spanish" ? spanish : id === "coding" ? coding : null;
  if (!c) return null;
  const done = c.list.filter((l) => s.lessons[l.id]).length;
  const l = courseCurrent(c, s);
  if (!l) return { href: `/${id}`, title: "Course complete", sub: `Course complete: ${c.list.length} lessons`, done, total: c.list.length };
  return { href: `/lesson/${c.key}/${l.id}`, title: l.title, sub: `${l.title}, Unit ${l.unit}: ${l.unitTitle} · ${done}/${c.list.length} done`, done, total: c.list.length };
}

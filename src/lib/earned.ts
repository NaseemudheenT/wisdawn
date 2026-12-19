import { levels } from "@/data/curriculum";
import { subjects, subjectLessonKey } from "@/data/subjects";
import { course, finalOf, isDone, PASS_MARK } from "./progress";
import type { LearnerState } from "./learner-store";

/** A certificate the learner has earned in Wisdawn, ready to be recorded with a public check page. */
export type Earned = { title: string; description: string; criteria: string; evidence: Record<string, unknown>; area: "English" | "Subjects" };

export function earnedCertificates(s: LearnerState): Earned[] {
  const out: Earned[] = [];
  for (const levelId of ["pre-a1", "a1"] as const) {
    const final = finalOf(levelId);
    const result = final ? s.lessons[final.id] : undefined;
    if (!result || result.best < PASS_MARK) continue;
    const level = levels.find((l) => l.id === levelId);
    const code = levelId === "pre-a1" ? "Pre-A1" : "A1";
    const lessons = course.filter((l) => l.unit.levelId === levelId);
    out.push({
      area: "English",
      title: `English ${code} certificate`,
      description: (level?.outcomes ?? []).join(" ").slice(0, 590),
      criteria: `Finished the ${code} course (${lessons.filter((l) => isDone(s, l)).length} lessons) and scored ${result.best}% in the final assessment; the pass mark is ${PASS_MARK}%.`,
      evidence: { level: code, score: result.best, date: result.last, lessons: lessons.length },
    });
  }
  for (const sub of subjects)
    for (const u of sub.units) {
      if (!u.lessons.every((l) => s.claimed.includes(`act:${subjectLessonKey(l.id)}`))) continue;
      out.push({
        area: "Subjects",
        title: `${sub.name}: ${u.title}`,
        description: u.why.slice(0, 590),
        criteria: `Completed every lesson in the unit (${u.lessons.length}): learn the idea, try it in a hands-on lab, check understanding, and connect it to real life.`,
        evidence: { subject: sub.id, unit: u.id, lessons: u.lessons.map((l) => l.title) },
      });
    }
  return out;
}

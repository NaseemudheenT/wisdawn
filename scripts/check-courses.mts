/*
 * Every other course must be playable too: French, Spanish, Coding and every world language (lessons and unit
 * reviews with valid answers), and every subject (each lesson teaches something and its check questions have one
 * real answer among distinct options).
 */
import { shortCourses } from "../src/data/short-courses.ts";
import { subjects } from "../src/data/subjects.ts";
import { moreSubjects } from "../src/data/subjects-more.ts";
import type { Exercise } from "../src/data/types.ts";

let bad = 0;
const say = (...a: unknown[]) => {
  bad++;
  console.log(...a);
};

function checkExercise(where: string, e: Exercise) {
  const x = e as Exercise & Record<string, unknown>;
  if (e.kind === "choice") {
    const o = x.options as string[];
    if (!o?.length || (x.answer as number) < 0 || (x.answer as number) >= o.length) say("BAD choice", where, x.prompt);
    if (o && new Set(o).size !== o.length) say("DUP option", where, x.prompt, o);
  }
  if (e.kind === "multi" && (x.answers as number[]).some((a) => a < 0 || a >= (x.options as string[]).length)) say("BAD multi", where, x.prompt);
  if (e.kind === "blank") {
    const o = x.options as string[];
    if (!o.includes(x.answer as string)) say("BAD blank", where, x.before);
    if (new Set(o).size !== o.length) say("DUP blank option", where, x.before);
  }
  if (e.kind === "arrange" && (x.tokens as string[]).length < 2) say("SHORT arrange", where);
  if (e.kind === "match") {
    const pairs = x.pairs as [string, string][] | undefined;
    if (pairs && new Set(pairs.map((p) => p[0])).size !== pairs.length) say("DUP match", where);
  }
}

let lessons = 0;
let exercises = 0;
for (const [key, c] of Object.entries(shortCourses)) {
  const ids = new Set<string>();
  for (const ref of c.list) {
    if (ids.has(ref.id)) say("DUP lesson id", key, ref.id);
    ids.add(ref.id);
    const l = c.get(ref.id);
    if (!l) {
      say("MISSING", key, ref.id, ref.title);
      continue;
    }
    lessons++;
    if (l.exercises.length < 3) say("TOO SHORT", key, ref.id, l.exercises.length);
    const eids = new Set<string>();
    for (const e of l.exercises) {
      exercises++;
      if (eids.has(e.id)) say("DUP exercise id", key, ref.id, e.id);
      eids.add(e.id);
      checkExercise(`${key}/${ref.id}`, e);
    }
  }
}

let subjectLessons = 0;
let questions = 0;
for (const s of [...subjects, ...moreSubjects]) {
  const ids = new Set<string>();
  if (!s.units.length) say("NO UNITS", s.id);
  for (const u of s.units) {
    if (!u.lessons.length) say("EMPTY UNIT", s.id, u.id);
    for (const l of u.lessons) {
      subjectLessons++;
      if (ids.has(l.id)) say("DUP subject lesson", s.id, l.id);
      ids.add(l.id);
      if (!l.learn.length || l.learn.some((p) => !p.trim())) say("NO TEACHING", s.id, l.id);
      if (!l.check.length) say("NO CHECK", s.id, l.id);
      for (const q of l.check) {
        questions++;
        if (q.options.length < 2 || q.answer < 0 || q.answer >= q.options.length) say("BAD question", s.id, l.id, q.q);
        if (new Set(q.options).size !== q.options.length) say("DUP options", s.id, l.id, q.q);
        if (!q.why.trim()) say("NO WHY", s.id, l.id, q.q);
      }
    }
  }
}

console.log(`${Object.keys(shortCourses).length} short courses, ${lessons} lessons, ${exercises} exercises; ${subjects.length + moreSubjects.length} subjects, ${subjectLessons} lessons, ${questions} questions; ${bad} problems`);
process.exit(bad ? 1 : 0);

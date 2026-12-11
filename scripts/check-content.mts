/* Every lesson in the course must have playable content with valid answers. */
import { course } from "../src/lib/progress.ts";
import { getLessonContent } from "../src/data/lessons.ts";

let bad = 0;
let total = 0;
for (const ref of course.filter((c) => c.ready)) {
  const l = getLessonContent(ref.id);
  if (!l || l.exercises.length < 4) {
    bad++;
    console.log("MISSING", ref.id, ref.title, l?.exercises.length);
    continue;
  }
  const ids = new Set<string>();
  for (const e of l.exercises) {
    total++;
    if (ids.has(e.id)) { bad++; console.log("DUP ID", ref.title, e.id); }
    ids.add(e.id);
    if (e.kind === "choice" && (e.answer < 0 || e.answer >= e.options.length)) { bad++; console.log("BAD choice", ref.title, e.prompt); }
    if (e.kind === "choice" && new Set(e.options).size !== e.options.length) { bad++; console.log("DUP option", ref.title, e.prompt, e.options); }
    if (e.kind === "multi" && e.answers.some((a) => a < 0)) { bad++; console.log("BAD multi", ref.title, e.prompt); }
    if (e.kind === "blank" && !e.options.includes(e.answer)) { bad++; console.log("BAD blank", ref.title, e.before); }
    if (e.kind === "blank" && new Set(e.options).size !== e.options.length) { bad++; console.log("DUP blank option", ref.title, e.before); }
    if (e.kind === "arrange" && e.tokens.length < 2) { bad++; console.log("SHORT arrange", ref.title); }
    if (e.kind === "write" && e.criteria) for (const c of e.criteria) { try { if (!new RegExp(c.pattern, "i").test(e.model)) { bad++; console.log("MODEL FAILS", ref.title, c.label); } } catch { bad++; console.log("BAD REGEX", ref.title, c.pattern); } }
    if (e.kind === "write" && !/^[A-Z]/.test(e.model)) { bad++; console.log("MODEL CAPITAL", ref.title); }
  }
}
console.log(`${course.filter((c) => c.ready).length} playable lessons (${course.length} in the full course map), ${total} exercises, ${bad} problems`);
process.exit(bad ? 1 : 0);

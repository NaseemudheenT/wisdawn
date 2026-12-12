/** Print every public route (one per line) for the crawl test. */
import { course } from "../src/lib/progress";
import { units } from "../src/data/curriculum";
import { screens } from "../src/data/screens";
import { books } from "../src/data/books";
import { shortCourses } from "../src/data/short-courses";
const out = new Set<string>();
for (const s of screens)
  if (
    !s.route.includes("[") &&
    !s.route.startsWith("/admin") &&
    !s.route.startsWith("/design")
  )
    out.add(s.route);
for (const u of units) out.add(`/learn/unit/${u.id}`);
for (const l of course.filter((c) => c.ready)) out.add(`/lesson/${l.id}`);
out.add("/books");
out.add("/studio");
for (const r of [
  "/tools",
  "/placement",
  "/tools/daily",
  "/tools/lightning",
  "/tools/mock-exam",
  "/review",
  "/words",
  "/handbook",
  "/pronunciation",
  "/dictation",
  "/notebook",
  "/verify",
  "/card",
  "/friends",
  "/assistant",
  "/card?n=Amira&h=amira&l=Pre-A1&s=December%202026&x=120&k=3&d=4&c=English,French&id=WD3937116225",
  "/books/my",
  "/royal",
  "/chess",
  "/owner",
  "/rhymes",
  "/privacy",
  "/terms",
])
  out.add(r);
for (const b of books) out.add(`/books/${b.id}`);
for (const c of Object.values(shortCourses)) {
  out.add(c.home);
  for (const l of c.list) out.add(`/lesson/${c.key}/${l.id}`);
}
console.log([...out].join("\n"));

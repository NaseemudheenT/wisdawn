/** Print every public route (one per line) for the crawl test. */
import { course } from "../src/lib/progress";
import { units } from "../src/data/curriculum";
import { screens } from "../src/data/screens";
import { books } from "../src/data/books";
import { shortCourses } from "../src/data/short-courses";
import { subjects } from "../src/data/subjects";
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
// The school: subjects, classes, live classes, reels, transcript.
for (const r of ["/courses", "/wis", "/board", "/explore/ocean", "/explore/space", "/subjects", "/classes", "/live", "/reels", "/transcript", "/certificates", "/verify?id=0b6f1c2e-2a6d-4f55-9d6e-7c8a1e2b3c4d"]) out.add(r);
for (const s of subjects) {
  out.add(`/subjects/${s.id}`);
  for (const u of s.units) for (const l of u.lessons) out.add(`/subjects/${s.id}/${l.id}`);
}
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

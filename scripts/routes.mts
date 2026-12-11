/** Print every public route (one per line) for the crawl test. */
import { course } from "../src/lib/progress";
import { units } from "../src/data/curriculum";
import { screens } from "../src/data/screens";
const out = new Set<string>();
for (const s of screens) if (!s.route.includes("[") && !s.route.startsWith("/admin") && !s.route.startsWith("/design")) out.add(s.route);
for (const u of units) out.add(`/learn/unit/${u.id}`);
for (const l of course.filter((c) => c.ready)) out.add(`/lesson/${l.id}`);
console.log([...out].join("\n"));

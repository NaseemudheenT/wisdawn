/**
 * Smart search (the search field in the top bar): one box for everything. It works out what was typed and goes
 * to the right place instead of sending every word to the dictionary:
 *  - a page or feature name ("campus", "settings", "wismeeting") → that page;
 *  - a course ("japanese", "physics") → that course;
 *  - a Wisdawn ID (amira.boldmeadow) or Wisdawn number (123 456 7890) → find that person;
 *  - talk or a question ("hello", "how are you", "what is gravity") → Wis;
 *  - a single word or two → the dictionary.
 */
import { primaryNav, secondaryNav } from "./nav";
import { courses } from "./courses";
import { learnHref } from "./active-course";
import { friendTalk } from "./wis-friend";
import { isKnowledgeQuestion } from "./wis-chat";

export type SearchTarget = { kind: "page"; href: string; label: string } | { kind: "wis"; text: string } | { kind: "dictionary"; href: string };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();

export function searchTarget(raw: string): SearchTarget {
  const q = raw.trim();
  const n = norm(q);
  if (!n) return { kind: "dictionary", href: "/dictionary" };
  const id = q.replace(/^@/, "").toLowerCase();
  if (/^[a-z]{2,12}\.[a-z]{6,24}$/.test(id) || /^\d{10}$/.test(q.replace(/\s/g, ""))) return { kind: "page", href: `/friends?find=${encodeURIComponent(id)}`, label: "Find people" };

  const items = [...primaryNav, ...secondaryNav.flatMap((g) => g.items)].filter((i) => !i.ownerOnly);
  const page = items.find((i) => norm(i.label) === n) ?? (n.length >= 4 ? items.find((i) => norm(i.label).startsWith(n)) : undefined);
  if (page) return { kind: "page", href: page.href, label: page.label };
  const course = courses.find((c) => c.live && (norm(c.name) === n || c.id === n || (n.length >= 4 && norm(c.name).startsWith(n))));
  if (course) return { kind: "page", href: learnHref(course), label: course.name };

  const words = n.split(" ").length;
  if (friendTalk(q) || isKnowledgeQuestion(q) || /^(hey|hi|hello|wis)\b/.test(n) || words >= 4 || q.endsWith("?")) return { kind: "wis", text: q };
  return { kind: "dictionary", href: `/dictionary?q=${encodeURIComponent(q)}` };
}

/**
 * Turns a timetable or test schedule, pasted or spoken, into planner items.
 *
 * Understands lines such as:
 *   "Monday 9:00 Physics"            → a weekly class every Monday at 09:00
 *   "Tue 10:30-11:30 Chemistry lab"  → weekly class on Tuesday at 10:30
 *   "Wednesday: 9 Maths, 11 English" → two weekly classes
 *   "12/01 Maths unit test"          → an exam on 12 January (day/month)
 *   "2027-02-15 Physics exam 10:00"  → an exam on that date at 10:00
 */
import type { PlanItem } from "./planner";

const DAYS: Record<string, number> = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function time(t: string): string | undefined {
  const m = t.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\b/i);
  if (!m) return undefined;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (m[3]) {
    const pm = m[3].toLowerCase() === "pm";
    if (pm && h < 12) h += 12;
    if (!pm && h === 12) h = 0;
  } else if (h >= 1 && h <= 6) h += 12; // "3 Physics" in a school timetable means 3 pm
  if (h > 23 || min > 59) return undefined;
  return `${pad(h)}:${pad(min)}`;
}

const clean = (s: string) => s.replace(/\s*(to|[-–])\s*\d{1,2}([:.]\d{2})?(\s*(am|pm)\b)?/i, " ").replace(/\b\d{1,2}([:.]\d{2})?(\s*(am|pm)\b)?/i, "").replace(/^[\s,:;-]+|[\s,:;-]+$/g, "").replace(/\s{2,}/g, " ");

export function parseTimetable(text: string, today: Date): Omit<PlanItem, "id">[] {
  const out: Omit<PlanItem, "id">[] = [];
  for (const raw of text.split(/\r?\n|;/)) {
    const line = raw.trim();
    if (!line) continue;
    // A dated test or exam: 2027-02-15 … or 15/02 … or 15-02-2027 …
    const iso = line.match(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/);
    const dm = line.match(/\b(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?\b/);
    const weekday = /^(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/i.test(line);
    if (!weekday && (iso || dm)) {
      let y: number, mo: number, d: number;
      if (iso) [y, mo, d] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
      else {
        d = Number(dm![1]);
        mo = Number(dm![2]);
        y = dm![3] ? Number(dm![3].length === 2 ? `20${dm![3]}` : dm![3]) : today.getFullYear();
        if (!dm![3] && new Date(y, mo - 1, d) < new Date(today.getFullYear(), today.getMonth(), today.getDate())) y += 1;
      }
      if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
        const rest = line.replace(iso?.[0] ?? dm![0], "");
        const title = clean(rest) || "Exam";
        const exam = /\b(exam|test|quiz|assessment|mid|final|unit test|viva|practical)\b/i.test(rest);
        out.push({ kind: exam ? "exam" : "event", title: title.slice(0, 100), date: keyOf(new Date(y, mo - 1, d)), time: time(rest), remind: exam ? 60 : undefined });
        continue;
      }
    }
    // A weekday timetable line.
    const day = line.match(/^(sun|mon|tues?|wed|thu(?:rs?)?|fri|sat)[a-z]*\b[\s:,-]*(.*)$/i);
    if (!day) continue;
    const wd = DAYS[day[1].toLowerCase().slice(0, 3)];
    const next = new Date(today.getFullYear(), today.getMonth(), today.getDate() + ((wd - today.getDay() + 7) % 7));
    for (const part of day[2].split(/,|\band\b/)) {
      const t = time(part);
      const title = clean(part);
      if (!title) continue;
      out.push({ kind: "class", title: title.slice(0, 100), date: keyOf(next), time: t, weekly: true, remind: t ? 10 : undefined, subject: title.split(" ")[0] });
    }
  }
  return out;
}

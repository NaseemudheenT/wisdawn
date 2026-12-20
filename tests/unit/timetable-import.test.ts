import { describe, expect, it } from "vitest";
import { parseTimetable } from "@/lib/timetable-import";

const today = new Date(2026, 11, 21); // Monday 21 December 2026

describe("timetable import", () => {
  it("reads weekly classes, one or several per line", () => {
    const items = parseTimetable("Monday 9:00 Physics\nTue 10:30-11:30 Chemistry lab\nWednesday: 9 Maths, 11 English", today);
    expect(items.map((i) => [i.title, i.date, i.time, i.weekly])).toEqual([
      ["Physics", "2026-12-21", "09:00", true],
      ["Chemistry lab", "2026-12-22", "10:30", true],
      ["Maths", "2026-12-23", "09:00", true],
      ["English", "2026-12-23", "11:00", true],
    ]);
  });
  it("reads dated tests and exams", () => {
    const items = parseTimetable("12/01 Maths unit test\n2027-02-15 Physics exam 10:00", today);
    expect(items[0]).toMatchObject({ kind: "exam", title: "Maths unit test", date: "2027-01-12" });
    expect(items[1]).toMatchObject({ kind: "exam", title: "Physics exam", date: "2027-02-15", time: "10:00" });
  });
  it("treats afternoon hours without am/pm as school afternoons", () => {
    expect(parseTimetable("Friday 2 Biology", today)[0]).toMatchObject({ time: "14:00", date: "2026-12-25" });
  });
});

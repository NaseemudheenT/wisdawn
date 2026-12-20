"use client";

/**
 * Campus planner: the learner's own calendar of classes, exams, deadlines, events and meetings, with reminders.
 * Kept on this device. Study Desk work with a due date shows on the same calendar, so nothing is entered twice.
 */
import { localStore } from "./local-store";
import { deskList } from "./desk";

export type PlanKind = "class" | "exam" | "deadline" | "event" | "meeting" | "reminder";
export type PlanItem = {
  id: string;
  kind: PlanKind;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM, optional */
  time?: string;
  subject?: string;
  note?: string;
  /** Meeting room code, for kind "meeting". */
  room?: string;
  /** Minutes before the time to remind (0 = at the time). Undefined = no reminder. */
  remind?: number;
  done?: boolean;
  /** Repeats every week on the same day (timetable classes). */
  weekly?: boolean;
};

export const KIND_LABEL: Record<PlanKind, string> = {
  class: "Class",
  exam: "Exam",
  deadline: "Deadline",
  event: "Event",
  meeting: "Meeting",
  reminder: "Reminder",
};

export const planner = localStore<PlanItem[]>("wisdawn-planner", []);

export function addPlan(item: Omit<PlanItem, "id">) {
  const it = { ...item, id: crypto.randomUUID() };
  planner.set((l) => [...l, it]);
  return it;
}
export function updatePlan(id: string, patch: Partial<PlanItem>) {
  planner.set((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
}
export function removePlan(id: string) {
  planner.set((l) => l.filter((x) => x.id !== id));
}

export const dayKeyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fromKey = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** Everything on one day: planner items (weekly ones on their weekday) and Study Desk work due that day. */
export function itemsOn(list: PlanItem[], key: string): PlanItem[] {
  const wd = fromKey(key).getDay();
  const own = list.filter((x) => x.date === key || (x.weekly && fromKey(x.date).getDay() === wd && x.date <= key));
  const desk: PlanItem[] = deskList()
    .filter((w) => w.due === key && !w.done)
    .map((w) => ({ id: `desk-${w.id}`, kind: "deadline", title: w.title, date: key, subject: w.subject }));
  return [...own, ...desk].sort((a, b) => (a.time ?? "99").localeCompare(b.time ?? "99"));
}

/** The next things coming up, from today. */
export function upcoming(list: PlanItem[], from: Date, days = 14, max = 8): (PlanItem & { on: string })[] {
  const out: (PlanItem & { on: string })[] = [];
  for (let i = 0; i < days && out.length < max; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    const k = dayKeyOf(d);
    for (const it of itemsOn(list, k)) if (!it.done) out.push({ ...it, on: k });
  }
  return out.slice(0, max);
}

/** Days until a date (0 today, negative in the past). */
export function daysUntil(key: string, now: Date) {
  const a = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((fromKey(key).getTime() - a) / 86400000);
}

const FIRED = "wisdawn-planner-fired";
/** Reminders due now (called every minute while Wisdawn is open). Each fires once. */
export function dueReminders(now: Date): PlanItem[] {
  const list = planner.get();
  const k = dayKeyOf(now);
  let fired: string[] = [];
  try {
    fired = JSON.parse(localStorage.getItem(FIRED) ?? "[]") as string[];
  } catch {}
  const mins = now.getHours() * 60 + now.getMinutes();
  const due = itemsOn(list, k).filter((x) => {
    if (x.remind === undefined || x.done) return false;
    const tag = `${x.id}@${k}`;
    if (fired.includes(tag)) return false;
    const [h, m] = (x.time ?? "08:00").split(":").map(Number);
    const at = h * 60 + m - x.remind;
    return mins >= at && mins <= h * 60 + m + 60;
  });
  if (due.length) {
    fired = [...fired, ...due.map((x) => `${x.id}@${k}`)].slice(-300);
    localStorage.setItem(FIRED, JSON.stringify(fired));
  }
  return due;
}

/**
 * Daily reminders. At the time the learner chooses, if today's goal is not met yet, the
 * device shows a notification (or an in-app message when notifications are not allowed).
 * Reminders appear while Wisdawn is open in a tab or installed; reminders to a closed app
 * need push from the Wisdawn server.
 */
import { useSyncExternalStore } from "react";

const KEY = "wisdawn-reminder";
export type Reminder = { on: boolean; time: string };
const DEFAULT: Reminder = { on: false, time: "19:00" };
const subs = new Set<() => void>();
let raw = "";
let snap = DEFAULT;

function read(): Reminder {
  try {
    const r = localStorage.getItem(KEY) ?? "";
    if (r !== raw) {
      raw = r;
      snap = r ? { ...DEFAULT, ...(JSON.parse(r) as Partial<Reminder>) } : DEFAULT;
    }
  } catch {}
  return snap;
}

export function setReminder(patch: Partial<Reminder>) {
  localStorage.setItem(KEY, JSON.stringify({ ...read(), ...patch }));
  subs.forEach((f) => f());
}

export function useReminder() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    read,
    () => DEFAULT,
  );
}

export function notificationState(): "granted" | "denied" | "default" | "unsupported" {
  return typeof Notification === "undefined" ? "unsupported" : Notification.permission;
}

export async function askNotifications() {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.requestPermission();
}

/** Called every minute while the app is open. Returns true when a reminder is due now. */
export function reminderDue(now: Date, goalMet: boolean) {
  const r = read();
  if (!r.on || goalMet) return false;
  const [h, m] = r.time.split(":").map(Number);
  const day = now.toISOString().slice(0, 10);
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return false;
  if (localStorage.getItem("wisdawn-reminded") === day) return false;
  localStorage.setItem("wisdawn-reminded", day);
  return true;
}

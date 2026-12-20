"use client";

/**
 * Focus modes, the way a phone does them: choose Do Not Disturb, Study, Reading, Sleep or Personal, for an hour,
 * until this evening, or until you turn it off. While a mode is on, Wisdawn holds back the notifications that mode
 * doesn't allow (Study still lets planner reminders through; Personal lets friends' messages and calls through)
 * and shows the mode on the Dynamic Island.
 */
import { localStore } from "./local-store";

export type FocusModeId = "dnd" | "study" | "reading" | "sleep" | "personal";
export type Alert = "reminders" | "messages" | "calls" | "notices";
export const FOCUS_MODES: { id: FocusModeId; name: string; color: string; allows: Alert[]; line: string }[] = [
  { id: "dnd", name: "Do Not Disturb", color: "#5e5ce6", allows: [], line: "Everything waits until you're back" },
  { id: "study", name: "Study", color: "#0a84ff", allows: ["reminders"], line: "Only your planner reminders" },
  { id: "reading", name: "Reading", color: "#ff9f0a", allows: ["reminders"], line: "Quiet pages, reminders only" },
  { id: "sleep", name: "Sleep", color: "#30b0c7", allows: [], line: "Nothing until morning" },
  { id: "personal", name: "Personal", color: "#bf5af2", allows: ["messages", "calls"], line: "Friends can still reach you" },
];

type State = { mode: FocusModeId | null; until: number | null };
export const focusMode = localStore<State>("wisdawn-focus-mode", { mode: null, until: null });

export function activeFocus(now = Date.now()) {
  const s = focusMode.get();
  if (!s.mode) return null;
  if (s.until && now > s.until) return null;
  return FOCUS_MODES.find((m) => m.id === s.mode) ?? null;
}

export function useFocusMode() {
  const s = focusMode.use();
  return { ...s, info: s.mode ? (FOCUS_MODES.find((m) => m.id === s.mode) ?? null) : null };
}

/** "hour" = 60 minutes; "evening" = until 7 pm (or midnight once it's past 7 pm); "off" = until turned off. */
export function setFocusMode(mode: FocusModeId | null, length: "hour" | "evening" | "off" = "off") {
  if (!mode) return focusMode.set({ mode: null, until: null });
  const now = new Date();
  let until: number | null = null;
  if (length === "hour") until = now.getTime() + 3600_000;
  if (length === "evening") {
    const e = new Date(now);
    e.setHours(now.getHours() >= 19 ? 24 : 19, 0, 0, 0);
    until = e.getTime();
  }
  focusMode.set({ mode, until });
  window.dispatchEvent(new CustomEvent("wisdawn:focus-mode", { detail: { mode } }));
}

/** Should this kind of alert reach the learner right now? */
export function focusAllows(kind: Alert) {
  const f = activeFocus();
  return !f || f.allows.includes(kind);
}

export function untilLabel(until: number | null) {
  if (!until) return "Until you turn it off";
  const d = new Date(until);
  return `Until ${d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
}

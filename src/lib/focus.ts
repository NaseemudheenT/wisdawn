"use client";

import { useEffect, useSyncExternalStore } from "react";
import { logActivity } from "./learner-store";

/**
 * Focus timer (Pomodoro): 25 minutes of study, then a 5-minute break.
 * A finished focus session counts as study time and earns 10 XP.
 */
const KEY = "wisdawn-focus";
export type FocusState = { mode: "idle" | "focus" | "break"; end: number; length: number };
const IDLE: FocusState = { mode: "idle", end: 0, length: 0 };

const listeners = new Set<() => void>();
let raw: string | null = null;
function readRaw() {
  if (raw !== null) return raw;
  try {
    raw = localStorage.getItem(KEY) ?? JSON.stringify(IDLE);
  } catch {
    raw = JSON.stringify(IDLE);
  }
  return raw;
}
function write(s: FocusState) {
  raw = JSON.stringify(s);
  try {
    localStorage.setItem(KEY, raw);
  } catch {}
  listeners.forEach((l) => l());
}
export function focusState(): FocusState {
  try {
    return JSON.parse(readRaw()) as FocusState;
  } catch {
    return IDLE;
  }
}
export const startFocus = (minutes = 25) => write({ mode: "focus", end: Date.now() + minutes * 60_000, length: minutes * 60 });
export const startBreak = (minutes = 5) => write({ mode: "break", end: Date.now() + minutes * 60_000, length: minutes * 60 });
export const stopFocus = () => write(IDLE);

/** Seconds left, re-rendering every second while a timer runs. */
export function useFocus() {
  const json = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      const id = window.setInterval(fn, 1000);
      return () => {
        listeners.delete(fn);
        window.clearInterval(id);
      };
    },
    readRaw,
    () => JSON.stringify(IDLE),
  );
  const s = JSON.parse(json) as FocusState;
  const left = useSyncExternalStore(
    (fn) => {
      const id = window.setInterval(fn, 1000);
      return () => window.clearInterval(id);
    },
    () => (s.mode === "idle" ? 0 : Math.max(0, Math.ceil((s.end - Date.now()) / 1000))),
    () => 0,
  );
  return { ...s, left };
}

/** Mounted once: finishes sessions even when the panel is closed. */
export function FocusWatcher({ onDone }: { onDone: (mode: "focus" | "break") => void }) {
  useEffect(() => {
    const tick = () => {
      const s = focusState();
      if (s.mode === "idle" || Date.now() < s.end) return;
      if (s.mode === "focus") {
        logActivity({ key: `focus-${s.end}`, title: "Focus session", xp: 10, seconds: s.length });
        startBreak();
      } else stopFocus();
      onDone(s.mode);
    };
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [onDone]);
  return null;
}

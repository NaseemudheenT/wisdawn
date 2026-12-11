"use client";

import { useSyncExternalStore } from "react";

/** App-wide comfort settings: calmer motion and larger text. Applied before paint too (see theme.ts). */
export const MOTION_KEY = "wisdawn-motion";
export const TEXT_KEY = "wisdawn-text";

const listeners = new Set<() => void>();
const read = (k: string) => {
  try {
    return localStorage.getItem(k) === "1";
  } catch {
    return false;
  }
};

export function setPref(key: typeof MOTION_KEY | typeof TEXT_KEY, on: boolean) {
  try {
    localStorage.setItem(key, on ? "1" : "0");
  } catch {}
  document.documentElement.classList.toggle(key === MOTION_KEY ? "calm-motion" : "text-large", on);
  listeners.forEach((l) => l());
}

export function usePref(key: typeof MOTION_KEY | typeof TEXT_KEY) {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => read(key),
    () => false,
  );
}

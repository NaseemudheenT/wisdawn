"use client";

import { useSyncExternalStore } from "react";

/** App-wide comfort settings: calmer motion and larger text. Applied before paint too (see theme.ts). */
export const MOTION_KEY = "wisdawn-motion";
export const TEXT_KEY = "wisdawn-text";

const listeners = new Set<() => void>();
const read = (k: string) => {
  try {
    if (k === SMOOTH_KEY) return localStorage.getItem(k) !== "0";
    return localStorage.getItem(k) === "1";
  } catch {
    return false;
  }
};

/** "1" keeps the full side menu open; otherwise it is the slim icon rail. */
export const MENU_KEY = "wisdawn-menu-open";
/** Smooth mode: on unless switched off ("0"). Keeps iPads and laptops fast (see html.smooth in globals.css). */
export const SMOOTH_KEY = "wisdawn-smooth";
type PrefKey = typeof MOTION_KEY | typeof TEXT_KEY | typeof MENU_KEY | typeof SMOOTH_KEY;

export function setPref(key: PrefKey, on: boolean) {
  try {
    localStorage.setItem(key, on ? "1" : "0");
  } catch {}
  if (key === MENU_KEY)
    document.documentElement.classList.toggle("menu-mini", !on);
  else if (key === SMOOTH_KEY)
    document.documentElement.classList.toggle("smooth", on);
  else
    document.documentElement.classList.toggle(
      key === MOTION_KEY ? "calm-motion" : "text-large",
      on,
    );
  listeners.forEach((l) => l());
}

export function usePref(key: PrefKey) {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => read(key),
    () => false,
  );
}

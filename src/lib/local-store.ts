"use client";

import { useSyncExternalStore } from "react";

/**
 * A small typed store kept in localStorage on this device, shared live across every component and tab.
 * Used by Campus (planner, syllabus, school updates, meetings), so each feature doesn't repeat the plumbing.
 */
export function localStore<T>(key: string, fallback: T) {
  const event = `wisdawn:${key}`;
  const empty = JSON.stringify(fallback);
  let raw: string | null = null;
  let snap: T = fallback;
  const readRaw = () => {
    try {
      return localStorage.getItem(key) ?? empty;
    } catch {
      return empty;
    }
  };
  const get = (): T => {
    const r = readRaw();
    if (r !== raw) {
      raw = r;
      try {
        snap = JSON.parse(r) as T;
      } catch {
        snap = fallback;
      }
    }
    return snap;
  };
  const set = (next: T | ((prev: T) => T)) => {
    const value = typeof next === "function" ? (next as (p: T) => T)(get()) : next;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
    window.dispatchEvent(new Event(event));
  };
  const subscribe = (fn: () => void) => {
    window.addEventListener(event, fn);
    window.addEventListener("storage", fn);
    return () => {
      window.removeEventListener(event, fn);
      window.removeEventListener("storage", fn);
    };
  };
  const use = () => useSyncExternalStore(subscribe, get, () => fallback);
  return { get, set, use, key };
}

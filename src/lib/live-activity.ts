"use client";

import { useSyncExternalStore } from "react";

/**
 * Live activities for the Dynamic Island. Any feature that is doing something right now (a lesson in progress,
 * a live class, an ocean dive, a reel rendering, an upload) reports it here; the Island shows the most important
 * one and its panel lists them all. Activities end when the feature says so or when its page closes.
 */
export type LiveActivity = {
  id: string;
  icon: string;
  title: string;
  detail?: string;
  /** 0..1 */
  progress?: number;
  href?: string;
  /** Higher shows first: 3 calls and classes, 2 lessons and tasks, 1 background things. */
  priority: number;
};

let list: (LiveActivity & { at: number })[] = [];
let snap: LiveActivity[] = [];
const subs = new Set<() => void>();
let seq = 0;
const emit = () => {
  snap = [...list].sort((a, b) => b.priority - a.priority || b.at - a.at);
  subs.forEach((f) => f());
};

export function setActivity(a: LiveActivity) {
  const old = list.find((x) => x.id === a.id);
  if (old && old.title === a.title && old.detail === a.detail && old.progress === a.progress && old.icon === a.icon && old.href === a.href) return;
  seq += 1;
  list = [...list.filter((x) => x.id !== a.id), { ...a, at: old?.at ?? seq }];
  emit();
}
export function clearActivity(id: string) {
  if (!list.some((x) => x.id === id)) return;
  list = list.filter((x) => x.id !== id);
  emit();
}
export function useActivities(): LiveActivity[] {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => snap,
    () => snap,
  );
}

/** A short message on the Island (a course switch, a certificate, a hand raised). */
export function islandNotice(icon: string, text: string) {
  window.dispatchEvent(new CustomEvent("wisdawn:island-notice", { detail: { icon, text } }));
}

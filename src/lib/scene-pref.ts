"use client";

import { useSyncExternalStore } from "react";
import type { Scene } from "./courses";

/**
 * The view behind every page. Each course has its own places (English: London, Edinburgh, Oxford, Cambridge;
 * French: Paris; Spanish: Madrid; Chess: the royal castle; Coding: the tech city). "auto" shows the course's own
 * place; a place chosen in the Control Center is remembered for that course only. "Live details" (boats, swans, birds, planes,
 * lanterns) can be switched off for a quieter background.
 */
export const SCENE_KEY = "wisdawn-scene";
export const LIFE_KEY = "wisdawn-life";
export type SceneChoice = "auto" | Scene;

export const SCENE_INFO: Record<Scene, { name: string; icon: string }> = {
  london: { name: "London", icon: "🇬🇧" },
  edinburgh: { name: "Edinburgh", icon: "🏰" },
  oxford: { name: "Oxford", icon: "🎓" },
  cambridge: { name: "Cambridge", icon: "🚣" },
  paris: { name: "Paris", icon: "🇫🇷" },
  madrid: { name: "Madrid", icon: "🇪🇸" },
  castle: { name: "Royal castle", icon: "👑" },
  tech: { name: "Tech city", icon: "🌆" },
};

/** The places each course can be seen in. The first one is the course's own. */
export const SCENES_BY_COURSE: Record<string, Scene[]> = {
  english: ["london", "edinburgh", "oxford", "cambridge"],
  french: ["paris"],
  spanish: ["madrid"],
  chess: ["castle"],
  coding: ["tech"],
};

const keyFor = (course: string) => `${SCENE_KEY}-${course}`;

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
function readSceneFor(course: string): SceneChoice {
  try {
    const v = localStorage.getItem(keyFor(course)) as SceneChoice | null;
    return v && (v === "auto" || (SCENES_BY_COURSE[course] ?? []).includes(v)) ? v : "auto";
  } catch {
    return "auto";
  }
}
function readLife(): boolean {
  try {
    return localStorage.getItem(LIFE_KEY) !== "0";
  } catch {
    return true;
  }
}

export function setScene(course: string, v: SceneChoice) {
  try {
    localStorage.setItem(keyFor(course), v);
  } catch {}
  listeners.forEach((l) => l());
}

export function setLife(on: boolean) {
  try {
    localStorage.setItem(LIFE_KEY, on ? "1" : "0");
  } catch {}
  document.documentElement.classList.toggle("no-life", !on);
  listeners.forEach((l) => l());
}

/** The place chosen for this course ("auto" = the course's own place). */
export function useScene(course: string): SceneChoice {
  return useSyncExternalStore(subscribe, () => readSceneFor(course), () => "auto");
}

export function useLife(): boolean {
  return useSyncExternalStore(subscribe, readLife, () => true);
}

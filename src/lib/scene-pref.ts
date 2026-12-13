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

/** What each place is, for the Place Explorer: a line to read and the sights in the drawing. */
export const SCENE_STORY: Record<Scene, { line: string; sights: string[]; course: string }> = {
  london: { line: "The Thames runs past Big Ben while the London Eye turns and red buses cross the bridge.", sights: ["Big Ben", "London Eye", "Tower Bridge", "The Thames"], course: "english" },
  edinburgh: { line: "A castle on an old volcano looks down on the Old Town and the Scott Monument.", sights: ["Castle Rock", "Old Town", "Scott Monument", "Arthur's Seat"], course: "english" },
  oxford: { line: "The city of dreaming spires, where colleges have taught for nine hundred years.", sights: ["Radcliffe Camera", "College spires", "Willows", "Punts"], course: "english" },
  cambridge: { line: "Punts drift along the river behind King's College Chapel.", sights: ["King's College Chapel", "The Backs", "Punts", "Bridges"], course: "english" },
  paris: { line: "Boats glide along the Seine under the Eiffel Tower.", sights: ["Eiffel Tower", "The Seine", "Bateaux-mouches", "Rooftops"], course: "french" },
  madrid: { line: "From the Cuatro Torres to the Royal Palace and the Puerta de Alcalá.", sights: ["Royal Palace", "Puerta de Alcalá", "Cuatro Torres", "Plazas"], course: "spanish" },
  castle: { line: "The royal castle above a still lake, home of every chess piece.", sights: ["Castle towers", "Torches", "Banners", "The lake"], course: "chess" },
  tech: { line: "Glass towers, a data dome and a cable bridge, with drones over the bay.", sights: ["Data dome", "Glass towers", "Cable bridge", "Drones"], course: "coding" },
};

const VISITED_KEY = "wisdawn-visited";
/** Places the learner has visited (their passport stamps). */
export function readVisited(): Scene[] {
  try {
    return JSON.parse(localStorage.getItem(VISITED_KEY) ?? "[]") as Scene[];
  } catch {
    return [];
  }
}
export function stampVisited(p: Scene) {
  const v = readVisited();
  if (v.includes(p)) return;
  try {
    localStorage.setItem(VISITED_KEY, JSON.stringify([...v, p]));
  } catch {}
  listeners.forEach((l) => l());
}
let visitedRaw = "";
let visitedSnap: Scene[] = [];
export function useVisited(): Scene[] {
  return useSyncExternalStore(
    subscribe,
    () => {
      const raw = (typeof localStorage !== "undefined" && localStorage.getItem(VISITED_KEY)) || "[]";
      if (raw !== visitedRaw) {
        visitedRaw = raw;
        visitedSnap = readVisited();
      }
      return visitedSnap;
    },
    () => visitedSnap,
  );
}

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

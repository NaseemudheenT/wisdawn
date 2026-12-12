"use client";

import { useSyncExternalStore } from "react";
import type { Scene } from "./courses";

/**
 * The view behind every page. "auto" follows the course you are in (London for English, Paris for French and so on);
 * a city chosen in the Control Center stays until you set it back to Auto. "Live details" (boats, swans, birds, planes,
 * lanterns) can be switched off for a quieter background.
 */
export const SCENE_KEY = "wisdawn-scene";
export const LIFE_KEY = "wisdawn-life";
export type SceneChoice = "auto" | Scene;

export const SCENE_CHOICES: { id: SceneChoice; name: string; icon: string }[] = [
  { id: "auto", name: "My course", icon: "✨" },
  { id: "london", name: "London", icon: "🇬🇧" },
  { id: "paris", name: "Paris", icon: "🇫🇷" },
  { id: "madrid", name: "Madrid", icon: "🇪🇸" },
  { id: "castle", name: "Royal castle", icon: "🏰" },
  { id: "tech", name: "Tech city", icon: "🌆" },
  { id: "edinburgh", name: "Edinburgh", icon: "🏴" },
  { id: "oxford", name: "Oxford", icon: "🎓" },
  { id: "cambridge", name: "Cambridge", icon: "🚣" },
];

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const known = new Set(SCENE_CHOICES.map((c) => c.id));

function readScene(): SceneChoice {
  try {
    const v = localStorage.getItem(SCENE_KEY) as SceneChoice | null;
    return v && known.has(v) ? v : "auto";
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

export function setScene(v: SceneChoice) {
  try {
    localStorage.setItem(SCENE_KEY, v);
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

export function useScene(): SceneChoice {
  return useSyncExternalStore(subscribe, readScene, () => "auto");
}

export function useLife(): boolean {
  return useSyncExternalStore(subscribe, readLife, () => true);
}

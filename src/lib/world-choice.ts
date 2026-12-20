"use client";

import { useSyncExternalStore } from "react";
import type { EnvId } from "./environments";

/** The learner can pin one world for the whole app in Settings; "auto" lets each part of Wisdawn choose. */
export type WorldChoice = "auto" | EnvId;
export const WORLD_KEY = "wisdawn-world";
const EVENT = "wisdawn:world";

export function readWorldChoice(): WorldChoice {
  try {
    return (localStorage.getItem(WORLD_KEY) as WorldChoice) || "auto";
  } catch {
    return "auto";
  }
}
export function setWorldChoice(c: WorldChoice) {
  try {
    localStorage.setItem(WORLD_KEY, c);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
export function useWorldChoice(): WorldChoice {
  return useSyncExternalStore(subscribe, readWorldChoice, () => "auto");
}

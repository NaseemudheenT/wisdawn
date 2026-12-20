"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY } from "./theme";

/**
 * The light in Wisdawn's worlds: six phases of the day from the learner's own clock (their time zone), or a phase
 * chosen in Settings. Choosing a time of day elsewhere (the Control Center, or "Wis, turn into evening") moves the
 * worlds too. Changing it never reloads anything: the environment cross-fades in place.
 */
export type LightPhase = "dawn" | "morning" | "afternoon" | "sunset" | "evening" | "night";
export type LightChoice = "auto" | LightPhase;
export const LIGHT_PHASES: LightPhase[] = ["dawn", "morning", "afternoon", "sunset", "evening", "night"];
export const LIGHT_NAMES: Record<LightPhase, string> = { dawn: "Dawn", morning: "Morning", afternoon: "Afternoon", sunset: "Sunset", evening: "Evening", night: "Night" };
export const LIGHT_KEY = "wisdawn-light";
const EVENT = "wisdawn:light";

/** The phase for a local time: dawn 5:00, morning 6:30, afternoon 11:30, sunset 16:30, evening 18:30, night 20:30. */
export function lightPhaseAt(d: Date): LightPhase {
  const m = d.getHours() * 60 + d.getMinutes();
  if (m >= 300 && m < 390) return "dawn";
  if (m >= 390 && m < 690) return "morning";
  if (m >= 690 && m < 990) return "afternoon";
  if (m >= 990 && m < 1110) return "sunset";
  if (m >= 1110 && m < 1230) return "evening";
  return "night";
}

export function readLightChoice(): LightChoice {
  try {
    const v = localStorage.getItem(LIGHT_KEY);
    return v && (LIGHT_PHASES as string[]).includes(v) ? (v as LightPhase) : "auto";
  } catch {
    return "auto";
  }
}

/** The light right now: the Settings choice, else a time of day picked in the app, else the clock. */
export function currentLight(now = new Date()): LightPhase {
  const choice = readLightChoice();
  if (choice !== "auto") return choice;
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === "morning") return "morning";
    if (t === "day") return "afternoon";
    if (t === "evening") return "sunset";
    if (t === "night") return "night";
  } catch {}
  return lightPhaseAt(now);
}

export function setLightChoice(c: LightChoice) {
  try {
    localStorage.setItem(LIGHT_KEY, c);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  const tick = window.setInterval(cb, 30000);
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  // a time of day chosen in the Control Center or by Wis changes <html data-phase>
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-phase"] });
  return () => {
    window.clearInterval(tick);
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
    mo.disconnect();
  };
}

export function useLightPhase(): LightPhase {
  return useSyncExternalStore(subscribe, () => currentLight(), () => "morning");
}

export function useLightChoice(): LightChoice {
  return useSyncExternalStore(subscribe, readLightChoice, () => "auto");
}

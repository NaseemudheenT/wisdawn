"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { SkyDial } from "@/components/ui/sky-dial";
import { cn } from "@/lib/cn";
import { applySky, PLACE_KEY, readChoices, resolveSky, THEME_KEY, WEATHER_KEY, type Phase, type Place, type PlaceChoice, type ThemeChoice, type Weather, type WeatherChoice } from "@/lib/theme";

/* Theme, time of day and weather ------------------------------------------ */

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const notify = () => listeners.forEach((l) => l());
const readChoice = () => readChoices().choice;
const readWeatherChoice = () => readChoices().weatherChoice;
const readDark = () => document.documentElement.classList.contains("dark");
const readPhase = () => (document.documentElement.dataset.phase as Phase) || "night";
const readWeather = () => (document.documentElement.dataset.weather as Weather) || "clear";
const readPlaceChoice = () => readChoices().placeChoice;
const readPlace = () => (document.documentElement.dataset.place as Place) || "london";

/**
 * Re-reads the clock and choices and redraws the sky. A switch between light and dark is instant: every colour
 * changes in the same frame, with transitions paused for that frame, so nothing fades or sweeps across the screen.
 */
export function refreshSky() {
  const { choice, weatherChoice, placeChoice } = readChoices();
  const next = resolveSky(choice, weatherChoice, placeChoice, new Date());
  const root = document.documentElement;
  const d = root.dataset;
  const changed = d.phase !== next.phase || d.weather !== next.weather || d.place !== next.place || d.clouds !== next.clouds || root.classList.contains("dark") !== next.dark;
  const themeFlip = root.classList.contains("dark") !== next.dark;
  if (themeFlip) root.classList.add("theme-instant");
  applySky(next);
  if (changed) notify();
  if (themeFlip) {
    void root.offsetHeight; // apply the new colours now, while transitions are off
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-instant")));
  }
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readChoice, () => "auto" as ThemeChoice);
  const weatherChoice = useSyncExternalStore(subscribe, readWeatherChoice, () => "auto" as WeatherChoice);
  const dark = useSyncExternalStore(subscribe, readDark, () => true);
  const phase = useSyncExternalStore(subscribe, readPhase, () => "night" as Phase);
  const weather = useSyncExternalStore(subscribe, readWeather, () => "clear" as Weather);
  const placeChoice = useSyncExternalStore(subscribe, readPlaceChoice, () => "auto" as PlaceChoice);
  const place = useSyncExternalStore(subscribe, readPlace, () => "london" as Place);
  const setTheme = useCallback((t: ThemeChoice) => {
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {}
    notify();
    refreshSky();
  }, []);
  const setWeather = useCallback((w: WeatherChoice) => {
    try {
      localStorage.setItem(WEATHER_KEY, w);
    } catch {}
    notify();
    refreshSky();
  }, []);
  const setPlace = useCallback((pl: PlaceChoice) => {
    try {
      localStorage.setItem(PLACE_KEY, pl);
    } catch {}
    notify();
    refreshSky();
  }, []);
  return { theme, dark, phase, weather, weatherChoice, place, placeChoice, setTheme, setWeather, setPlace };
}

/** Keeps the sky in step with the learner's clock: morning, day, evening and night arrive on their own. */
export function SkyClock() {
  useEffect(() => {
    refreshSky();
    const id = window.setInterval(() => refreshSky(), 30_000);
    const onVisible = () => document.visibilityState === "visible" && refreshSky();
    const onScene = () => refreshSky();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("wisdawn:scene", onScene);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("wisdawn:scene", onScene);
    };
  }, []);
  return null;
}

const PHASE_NAME: Record<Phase, string> = { morning: "Morning", day: "Afternoon", evening: "Evening", night: "Night" };

/**
 * The time-of-day toggle: the Sky Dial (the Daylight Dial, with four stops). Turn it or tap it to go from
 * morning to afternoon, evening and night, and the whole app follows. Auto (the clock) is in Settings.
 */
export function ThemeToggle({ className, size = 46 }: { className?: string; size?: number }) {
  const { phase, setTheme } = useTheme();
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className={cn("shrink-0", className)} style={{ width: size, height: size }} title={`${PHASE_NAME[phase]}: turn or tap to change`}>
      <SkyDial
        size={size}
        scene={false}
        value={phase}
        label={`Time of day: ${PHASE_NAME[phase]}`}
        onChange={(v) => setTheme(v)}
      />
    </div>
  );
}

/* Screen states ------------------------------------------------------------ */

/** Wrapper kept for screens that will switch on real loading and error states. */
export function ScreenState({ children }: { skeleton?: string; empty?: unknown; error?: unknown; locked?: unknown; children: ReactNode }) {
  return <>{children}</>;
}

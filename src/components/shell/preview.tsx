"use client";

import { useCallback, useEffect, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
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

/** Re-reads the clock and choices and redraws the sky; with View Transitions a theme change spreads out from the click as a circle. */
export function refreshSky(origin?: { x: number; y: number }) {
  const { choice, weatherChoice, placeChoice } = readChoices();
  const next = resolveSky(choice, weatherChoice, placeChoice, new Date());
  const root = document.documentElement;
  const d = root.dataset;
  const changed = d.phase !== next.phase || d.weather !== next.weather || d.place !== next.place || d.clouds !== next.clouds || root.classList.contains("dark") !== next.dark;
  const swap = () => {
    applySky(next);
    if (changed) notify();
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !reduce && root.classList.contains("dark") !== next.dark) {
    root.style.setProperty("--tx", `${origin?.x ?? window.innerWidth - 80}px`);
    root.style.setProperty("--ty", `${origin?.y ?? 40}px`);
    doc.startViewTransition(swap);
  } else swap();
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readChoice, () => "auto" as ThemeChoice);
  const weatherChoice = useSyncExternalStore(subscribe, readWeatherChoice, () => "auto" as WeatherChoice);
  const dark = useSyncExternalStore(subscribe, readDark, () => true);
  const phase = useSyncExternalStore(subscribe, readPhase, () => "night" as Phase);
  const weather = useSyncExternalStore(subscribe, readWeather, () => "clear" as Weather);
  const placeChoice = useSyncExternalStore(subscribe, readPlaceChoice, () => "auto" as PlaceChoice);
  const place = useSyncExternalStore(subscribe, readPlace, () => "london" as Place);
  const setTheme = useCallback((t: ThemeChoice, origin?: { x: number; y: number }) => {
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {}
    notify();
    refreshSky(origin);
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
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  return null;
}

/**
 * Day and night switch. Day: a sunny sky with clouds and the sun on the left.
 * Night: a starry sky with the moon on the right.
 * Hidden while the theme is Auto: then the sky follows the learner's clock.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, dark, setTheme } = useTheme();
  if (theme === "auto") return null;
  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTheme(dark ? "light" : "dark", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Night mode"
      title={dark ? "Switch to day" : "Switch to night"}
      onClick={onClick}
      className={cn(
        "relative h-9 w-[74px] shrink-0 overflow-hidden rounded-full shadow-[inset_0_2px_6px_rgb(0_0_0/0.25),0_0_0_1px_rgb(255_255_255/0.12)] transition-transform hover:scale-[1.03] active:scale-95",
        className,
      )}
    >
      {/* skies */}
      <span className={cn("absolute inset-0 bg-[linear-gradient(180deg,#4fb2ff,#a8dcff)] opacity-100 transition-opacity duration-500 dark:opacity-0")} aria-hidden />
      <span className={cn("absolute inset-0 bg-[linear-gradient(180deg,#0a0d33,#2b2373)] opacity-0 transition-opacity duration-500 dark:opacity-100")} aria-hidden />
      {/* clouds */}
      <span className={cn("absolute inset-0 translate-y-0 opacity-100 transition-all duration-500 dark:translate-y-6 dark:opacity-0")} aria-hidden>
        <span className="absolute -bottom-2 right-1 size-6 rounded-full bg-white" />
        <span className="absolute -bottom-3 right-5 size-6 rounded-full bg-white/95" />
        <span className="absolute bottom-0 right-8 size-4 rounded-full bg-white/90" />
        <span className="absolute right-3 top-1.5 h-1.5 w-4 rounded-full bg-white/80" />
      </span>
      {/* stars */}
      <span className={cn("absolute inset-0 -translate-y-5 opacity-0 transition-all duration-500 dark:translate-y-0 dark:opacity-100")} aria-hidden>
        <span className="absolute left-3 top-2 size-[3px] rounded-full bg-white" />
        <span className="absolute left-7 top-5 size-[2px] rounded-full bg-white/80" />
        <span className="absolute left-5 top-[26px] size-[3px] rounded-full bg-white/90" />
        <span className="absolute left-10 top-2.5 size-[2px] rounded-full bg-white/70" />
        <span className="absolute left-[30px] top-[14px] size-[2px] rounded-full bg-white" />
      </span>
      {/* knob: sun or moon */}
      <span
        className={cn(
          "absolute left-1 top-1 size-7 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
          "translate-x-0 dark:translate-x-[38px] dark:rotate-[360deg]",
        )}
        aria-hidden
      >
        <span className={cn("absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff7b0,#ffc531_60%,#ff9f1a)] shadow-[0_0_14px_4px_rgb(255_200_60/0.65)] opacity-100 transition-opacity duration-500 dark:opacity-0")} />
        <span className={cn("absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_35%,#ffffff,#dfe3f5_60%,#b9bfdc)] shadow-[0_0_12px_3px_rgb(200_210_255/0.45)] opacity-0 transition-opacity duration-500 dark:opacity-100")}>
          <span className="absolute left-[7px] top-[6px] size-2 rounded-full bg-[#c3c8e2]" />
          <span className="absolute bottom-[6px] right-[6px] size-1.5 rounded-full bg-[#c3c8e2]" />
          <span className="absolute bottom-[9px] left-[6px] size-1 rounded-full bg-[#c3c8e2]" />
        </span>
      </span>
    </button>
  );
}

/* Screen states ------------------------------------------------------------ */

/** Wrapper kept for screens that will switch on real loading and error states. */
export function ScreenState({ children }: { skeleton?: string; empty?: unknown; error?: unknown; locked?: unknown; children: ReactNode }) {
  return <>{children}</>;
}

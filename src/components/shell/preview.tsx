"use client";

import { useCallback, useEffect, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { playSfx } from "@/lib/sfx";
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

const NEXT: Record<Phase, Phase> = { morning: "day", day: "evening", evening: "night", night: "morning" };
const PHASE_NAME: Record<Phase, string> = { morning: "Morning", day: "Day", evening: "Evening", night: "Night" };
const PHASE_SKY: Record<Phase, string> = {
  morning: "linear-gradient(180deg,#7cc4ff,#ffd2a8)",
  day: "linear-gradient(180deg,#3fa6ff,#a8dcff)",
  evening: "linear-gradient(180deg,#5b3fa8,#ff8a5c)",
  night: "linear-gradient(180deg,#0a0d33,#2b2373)",
};

/**
 * The time-of-day switch: each tap moves on through morning, day, evening and night, and the whole app follows.
 * The sun rises on the left, stands high, sets, and the moon comes out. Auto (the clock) is in the Control Center.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { phase, setTheme } = useTheme();
  const next = NEXT[phase];
  const at = ["morning", "day", "evening", "night"].indexOf(phase);
  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    playSfx("switch");
    setTheme(next, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };
  return (
    <button
      type="button"
      aria-label={`Time of day: ${PHASE_NAME[phase]}. Switch to ${PHASE_NAME[next].toLowerCase()}`}
      title={`${PHASE_NAME[phase]}: tap for ${PHASE_NAME[next].toLowerCase()}`}
      onClick={onClick}
      className={cn(
        "relative h-9 w-[86px] shrink-0 overflow-hidden rounded-full shadow-[inset_0_2px_6px_rgb(0_0_0/0.25),0_0_0_1px_rgb(255_255_255/0.12)] transition-transform hover:scale-[1.03] active:scale-95",
        className,
      )}
    >
      {(Object.keys(PHASE_SKY) as Phase[]).map((p) => (
        <span key={p} className={cn("absolute inset-0 transition-opacity duration-700", p === phase ? "opacity-100" : "opacity-0")} style={{ background: PHASE_SKY[p] }} aria-hidden />
      ))}
      {/* clouds by day, stars by night */}
      <span className={cn("absolute inset-0 transition-all duration-500", phase === "night" ? "translate-y-6 opacity-0" : "opacity-100")} aria-hidden>
        <span className="absolute -bottom-2 right-1 size-6 rounded-full bg-white/95" />
        <span className="absolute -bottom-3 right-5 size-6 rounded-full bg-white/90" />
        <span className="absolute bottom-0 right-8 size-4 rounded-full bg-white/80" />
      </span>
      <span className={cn("absolute inset-0 transition-all duration-500", phase === "night" ? "opacity-100" : "-translate-y-5 opacity-0")} aria-hidden>
        <span className="absolute right-4 top-2 size-[3px] rounded-full bg-white" />
        <span className="absolute right-8 top-5 size-[2px] rounded-full bg-white/80" />
        <span className="absolute right-12 top-[26px] size-[3px] rounded-full bg-white/90" />
        <span className="absolute right-[22px] top-[14px] size-[2px] rounded-full bg-white" />
      </span>
      {/* the knob: rising sun, high sun, setting sun, moon */}
      <span
        className="absolute left-1 top-1 size-7 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
        style={{ transform: `translateX(${at * 16.7}px) rotate(${at * 90}deg)` }}
        aria-hidden
      >
        <span className={cn("absolute inset-0 rounded-full transition-opacity duration-500", phase === "night" ? "opacity-0" : "opacity-100")} style={{ background: phase === "evening" ? "radial-gradient(circle at 35% 35%,#ffe1a8,#ff9a3c 60%,#f0642a)" : "radial-gradient(circle at 35% 35%,#fff7b0,#ffc531 60%,#ff9f1a)", boxShadow: "0 0 14px 4px rgb(255 190 60 / 0.6)" }} />
        <span className={cn("absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_35%,#ffffff,#dfe3f5_60%,#b9bfdc)] shadow-[0_0_12px_3px_rgb(200_210_255/0.45)] transition-opacity duration-500", phase === "night" ? "opacity-100" : "opacity-0")}>
          <span className="absolute left-[7px] top-[6px] size-2 rounded-full bg-[#c3c8e2]" />
          <span className="absolute bottom-[6px] right-[6px] size-1.5 rounded-full bg-[#c3c8e2]" />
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

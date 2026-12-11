"use client";

import { useCallback, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { THEME_KEY, type ThemeChoice } from "@/lib/theme";

/* Theme ------------------------------------------------------------------ */

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", fn);
  return () => {
    listeners.delete(fn);
    mq.removeEventListener("change", fn);
  };
};
const readChoice = (): ThemeChoice => {
  try {
    return (localStorage.getItem(THEME_KEY) as ThemeChoice) || "dark";
  } catch {
    return "dark";
  }
};
const readDark = () => document.documentElement.classList.contains("dark");

function resolve(choice: ThemeChoice) {
  return choice === "dark" || (choice === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
}

/** Switches theme; with View Transitions the new theme spreads out from the toggle as a circle. */
function applyTheme(choice: ThemeChoice, origin?: { x: number; y: number }) {
  const root = document.documentElement;
  const dark = resolve(choice);
  const swap = () => {
    root.classList.toggle("dark", dark);
    listeners.forEach((l) => l());
  };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !reduce && root.classList.contains("dark") !== dark) {
    root.style.setProperty("--tx", `${origin?.x ?? window.innerWidth - 80}px`);
    root.style.setProperty("--ty", `${origin?.y ?? 40}px`);
    doc.startViewTransition(swap);
  } else swap();
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readChoice, () => "dark" as ThemeChoice);
  const dark = useSyncExternalStore(subscribe, readDark, () => true);
  const setTheme = useCallback((t: ThemeChoice, origin?: { x: number; y: number }) => {
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {}
    applyTheme(t, origin);
  }, []);
  return { theme, dark, setTheme };
}

/**
 * Day and night switch. Day: a sunny sky with clouds and the sun on the left.
 * Night: a starry sky with the moon on the right.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { dark, setTheme } = useTheme();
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
      <span className={cn("absolute inset-0 bg-[linear-gradient(180deg,#4fb2ff,#a8dcff)] transition-opacity duration-500", dark ? "opacity-0" : "opacity-100")} aria-hidden />
      <span className={cn("absolute inset-0 bg-[linear-gradient(180deg,#0a0d33,#2b2373)] transition-opacity duration-500", dark ? "opacity-100" : "opacity-0")} aria-hidden />
      {/* clouds */}
      <span className={cn("absolute inset-0 transition-all duration-500", dark ? "translate-y-6 opacity-0" : "translate-y-0 opacity-100")} aria-hidden>
        <span className="absolute -bottom-2 right-1 size-6 rounded-full bg-white" />
        <span className="absolute -bottom-3 right-5 size-6 rounded-full bg-white/95" />
        <span className="absolute bottom-0 right-8 size-4 rounded-full bg-white/90" />
        <span className="absolute right-3 top-1.5 h-1.5 w-4 rounded-full bg-white/80" />
      </span>
      {/* stars */}
      <span className={cn("absolute inset-0 transition-all duration-500", dark ? "translate-y-0 opacity-100" : "-translate-y-5 opacity-0")} aria-hidden>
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
          dark ? "translate-x-[38px] rotate-[360deg]" : "translate-x-0",
        )}
        aria-hidden
      >
        <span className={cn("absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff7b0,#ffc531_60%,#ff9f1a)] shadow-[0_0_14px_4px_rgb(255_200_60/0.65)] transition-opacity duration-500", dark ? "opacity-0" : "opacity-100")} />
        <span className={cn("absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_35%,#ffffff,#dfe3f5_60%,#b9bfdc)] shadow-[0_0_12px_3px_rgb(200_210_255/0.45)] transition-opacity duration-500", dark ? "opacity-100" : "opacity-0")}>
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

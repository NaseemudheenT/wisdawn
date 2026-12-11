"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "./preview";
import { placeNames, weatherNames } from "@/lib/theme";

const ICON: Record<string, string> = { clear: "☀️", cloudy: "☁️", rain: "🌧️", snow: "❄️", fog: "🌫️", storm: "⛈️" };

/** Top-bar widget: the learner's local time, the weather and today's city. */
export function SkyChip() {
  const { weather, place, phase } = useTheme();
  const time = useSyncExternalStore(
    (fn) => {
      const id = window.setInterval(fn, 15_000);
      return () => window.clearInterval(id);
    },
    () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    () => "",
  );
  const icon = phase === "night" && weather === "clear" ? "🌙" : ICON[weather];
  return (
    <span className="hidden items-center gap-2 rounded-full border border-line bg-subtle px-3 py-1.5 text-small font-bold text-fg-2 xl:inline-flex" title={`${weatherNames[weather]} in ${placeNames[place].city}`}>
      <span aria-hidden>{icon}</span>
      <span className="tabular text-fg">{time}</span>
      <span className="text-fg-3">·</span>
      <span>{placeNames[place].city}</span>
    </span>
  );
}

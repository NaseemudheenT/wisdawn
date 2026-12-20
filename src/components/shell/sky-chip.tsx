"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "./preview";
import { weatherNames } from "@/lib/theme";
import { Glyph } from "@/components/ui/glyph";

export const WEATHER_ICON: Record<string, string> = { clear: "☀️", cloudy: "⛅", rain: "🌦️", snow: "❄️", fog: "🌫️", storm: "⛈️" };

/** One clock for the whole app: ticks every second, on the learner's own time. */
export const subscribeClock = (fn: () => void) => {
  let id = 0;
  const start = window.setTimeout(() => {
    fn();
    id = window.setInterval(fn, 1000);
  }, 1000 - (Date.now() % 1000));
  return () => {
    window.clearTimeout(start);
    window.clearInterval(id);
  };
};
export const readClock = () => {
  const n = new Date();
  return `${n.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })}|${n.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}`;
};

/** Top-bar clock: the learner's live local time (12-hour), today's date and the weather. */
export function SkyChip() {
  const { weather, phase } = useTheme();
  const now = useSyncExternalStore(subscribeClock, readClock, () => "");
  const [time, date] = now.split("|");
  const [clock, ampm] = (time ?? "").split(" ");
  const icon = phase === "night" && weather === "clear" ? "🌙" : WEATHER_ICON[weather];
  if (!now) return <span className="hidden h-9 w-[168px] rounded-full bg-subtle lg:inline-block" aria-hidden />;
  return (
    <span className="hidden h-9 items-center gap-2 rounded-full border border-line bg-subtle pl-2.5 pr-3.5 text-small font-bold text-fg-2 lg:inline-flex" title={`${weatherNames[weather]} in London`} role="timer" aria-label={`${time}, ${date}`}>
      <span aria-hidden className="text-[15px] leading-none">
        <Glyph e={icon} size={16} />
      </span>
      <span className="tabular text-fg">
        {clock}
        <span className="ml-1 text-[11px] font-extrabold text-fg-2">{ampm}</span>
      </span>
      <span className="hidden text-fg-3 xl:inline">·</span>
      <span className="hidden xl:inline">{date}</span>
    </span>
  );
}

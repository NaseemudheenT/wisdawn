"use client";

import { Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, Moon, Navigation, Sun, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import type { LiveWeather } from "@/lib/live-weather";
import { weatherNames, type Phase, type Weather } from "@/lib/theme";

/** The sky's colours for the card, like a weather app: by weather first, then by the time of day. */
function gradient(weather: Weather, phase: Phase) {
  if (weather === "storm") return "linear-gradient(160deg,#2c3140,#4b5263 55%,#6b7284)";
  if (weather === "rain") return phase === "night" ? "linear-gradient(160deg,#111a2f,#28344d)" : "linear-gradient(160deg,#4a5a72,#7d8ca3)";
  if (weather === "snow") return phase === "night" ? "linear-gradient(160deg,#1b2440,#3c4a6e)" : "linear-gradient(160deg,#8ea4c4,#c9d6e8)";
  if (weather === "fog") return "linear-gradient(160deg,#7c8798,#aab3c0)";
  if (weather === "cloudy")
    return phase === "night" ? "linear-gradient(160deg,#141c35,#34406a)" : phase === "evening" ? "linear-gradient(160deg,#4b4a7c,#b4778a)" : "linear-gradient(160deg,#5d7fae,#9fb6d6)";
  if (phase === "night") return "linear-gradient(160deg,#070d2b,#1d2f6b 70%,#2c3f85)";
  if (phase === "evening") return "linear-gradient(160deg,#2f2a6e,#8a4f8f 55%,#f08a5d)";
  if (phase === "morning") return "linear-gradient(160deg,#5f9be6,#a8c8f0 60%,#f6c6a3)";
  return "linear-gradient(160deg,#2f7fe6,#5ea7f5 60%,#8cc4fb)";
}

const ICONS: Record<string, LucideIcon> = {
  storm: CloudLightning,
  rain: CloudRain,
  snow: CloudSnow,
  fog: CloudFog,
  "cloudy-day": CloudSun,
  "cloudy-night": CloudMoon,
  "clear-day": Sun,
  "clear-night": Moon,
};

/** The weather drawn as a line icon, the way weather apps show it. */
export function WeatherGlyph({ weather, night, className, strokeWidth }: { weather: Weather; night: boolean; className?: string; strokeWidth?: number }) {
  const key = weather === "cloudy" || weather === "clear" ? `${weather}-${night ? "night" : "day"}` : weather;
  const Icon = ICONS[key] ?? Sun;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden />;
}

const PHASE_WORD: Record<Phase, string> = { morning: "Morning", day: "Afternoon", evening: "Evening", night: "Night" };

/**
 * The weather in the Control Center, laid out like a weather widget: the place, a big temperature, the
 * condition with the day's high and low, and the next hours. Without live weather it shows Wisdawn's own sky
 * and offers to show the real weather.
 */
export function WeatherCard({
  weather,
  phase,
  live,
  city,
  open,
  onToggle,
}: {
  weather: Weather;
  phase: Phase;
  live: LiveWeather | null;
  city: string;
  open: boolean;
  onToggle: () => void;
}) {
  const night = phase === "night" || phase === "evening";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={`Weather: ${live ? `${live.temp} degrees, ` : ""}${weatherNames[weather]}${live?.place ? ` in ${live.place}` : ""}. Change the weather`}
      className="relative block w-full overflow-hidden rounded-[20px] p-3.5 text-left text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]"
      style={{ background: gradient(weather, phase) }}
    >
      {/* soft light where the sun or moon is */}
      <span className={cn("pointer-events-none absolute -right-8 -top-10 size-36 rounded-full blur-2xl", night ? "bg-[rgb(170_180_255/0.25)]" : "bg-[rgb(255_236_170/0.45)]")} aria-hidden />
      <span className="relative flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="flex items-center gap-1 text-[13px] font-bold">
            <span className="truncate">{live?.place ?? (live ? "My location" : city)}</span>
            {live ? <Navigation className="size-3 shrink-0 fill-current" aria-hidden /> : null}
          </span>
          <span className="mt-0.5 block font-display text-[40px] font-[300] leading-none tabular">{live ? `${live.temp}°` : PHASE_WORD[phase]}</span>
        </span>
        <span className="flex flex-col items-end text-right">
          <WeatherGlyph weather={weather} night={phase === "night"} className="size-8 drop-shadow-[0_2px_6px_rgb(0_0_0/0.25)]" strokeWidth={1.8} />
          <span className="mt-1.5 text-[12.5px] font-semibold">{weatherNames[weather]}</span>
          {live && live.hi !== undefined && live.lo !== undefined ? (
            <span className="text-[12.5px] font-semibold text-white/85 tabular">
              H:{live.hi}° L:{live.lo}°
            </span>
          ) : null}
        </span>
      </span>
      {live?.hours?.length ? (
        <span className="relative mt-3 grid grid-cols-6 gap-1 border-t border-white/20 pt-2.5">
          {live.hours.map((h) => (
            <span key={h.label} className="flex flex-col items-center gap-1 text-[11px] font-semibold">
              <span className="text-white/85">{h.label}</span>
              <WeatherGlyph weather={h.weather} night={h.night} className="size-4" />
              <span className="tabular">{h.temp}°</span>
            </span>
          ))}
        </span>
      ) : (
        <span className="relative mt-2.5 flex items-center gap-1.5 border-t border-white/20 pt-2 text-[11.5px] font-semibold text-white/85">
          <Cloud className="size-3.5" aria-hidden /> Wisdawn&apos;s sky · tap to choose the weather or show the real weather
        </span>
      )}
    </button>
  );
}

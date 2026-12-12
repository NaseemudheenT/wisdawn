"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Headphones,
  MoveDiagonal,
  Pause,
  Play,
  Sparkles,
  SlidersHorizontal,
  Sun,
  Timer,
  Type,
  Volume2,
  Wand2,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useTheme } from "./preview";
import { ThemeDial } from "./theme-dial";
import { phaseNames, weatherNames, type WeatherChoice } from "@/lib/theme";
import { setAmbient, useAmbient } from "@/components/studio/ambient";
import { MOTION_KEY, TEXT_KEY, setPref, usePref } from "@/lib/prefs";
import { FocusWatcher, startFocus, stopFocus, useFocus } from "@/lib/focus";
import { useLearner, setSound } from "@/lib/learner-store";
import { useToast } from "@/components/ui/overlays";

const WX_ICON: Record<string, string> = {
  clear: "☀️",
  cloudy: "☁️",
  rain: "🌧️",
  snow: "❄️",
  fog: "🌫️",
  storm: "⛈️",
  auto: "🔄",
};

function Tile({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("cc-tile rounded-[22px] p-3", className)}>
      {children}
    </div>
  );
}

function RoundToggle({
  on,
  onClick,
  label,
  icon: Icon,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  icon: typeof Sun;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className="flex flex-col items-center gap-1.5 text-center"
    >
      <span
        className={cn(
          "grid size-12 place-items-center rounded-full transition-colors",
          on
            ? "bg-brand text-white shadow-[0_6px_18px_-6px_rgb(51_70_255/0.8)]"
            : "cc-round text-fg",
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="text-[11px] font-bold leading-tight text-fg-2">
        {label}
      </span>
    </button>
  );
}

function Slider({
  value,
  onChange,
  icon: Icon,
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  icon: typeof Sun;
  label: string;
}) {
  return (
    <label className="cc-slider relative flex h-11 items-center overflow-hidden rounded-full">
      <span
        className="cc-slider-fill absolute inset-y-0 left-0 rounded-full"
        style={{ width: `${Math.max(14, value * 100)}%` }}
      />
      <Icon className="cc-ink relative ml-3.5 size-4" aria-hidden />
      <span className="cc-ink relative ml-2 text-[12px] font-bold">
        {label.replace(" volume", "")}
      </span>
      <span className="relative ml-auto mr-4 text-[12px] font-bold tabular text-fg-2">
        {Math.round(value * 100)}%
      </span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
    </label>
  );
}

/** Mac-style Control Center: sky, weather, place, calm music, focus timer, comfort settings and today. */
export function ControlCenter() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { theme, setTheme, phase, weather, weatherChoice, setWeather } =
    useTheme();
  const amb = useAmbient();
  const calm = usePref(MOTION_KEY);
  const large = usePref(TEXT_KEY);
  const focus = useFocus();
  const s = useLearner();
  const { toast } = useToast();
  const [wxOpen, setWxOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (
        panel.current?.contains(e.target as Node) ||
        button.current?.contains(e.target as Node)
      )
        return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onDone = useCallback(
    (mode: "focus" | "break") => {
      toast(
        mode === "focus"
          ? {
              title: "Focus session complete: +10 XP",
              body: "Take a 5-minute break. Stretch, drink some water.",
              tone: "ok",
            }
          : {
              title: "Break over",
              body: "Ready for another focus session?",
              tone: "info",
            },
      );
    },
    [toast],
  );

  const mm = String(Math.floor(focus.left / 60)).padStart(2, "0");
  const ss = String(focus.left % 60).padStart(2, "0");

  return (
    <>
      <FocusWatcher onDone={onDone} />
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Control Center"
        title="Control Center"
        className={cn(
          "relative grid size-10 place-items-center rounded-full transition-colors hover:bg-subtle",
          open ? "bg-subtle text-fg" : "text-fg-2 hover:text-fg",
        )}
      >
        <SlidersHorizontal className="size-5" aria-hidden />
        {focus.mode !== "idle" ? (
          <span
            className="absolute right-1 top-1 size-2 animate-pulse rounded-full bg-warn"
            aria-hidden
          />
        ) : null}
      </button>
      {open
        ? createPortal(
            <div
              ref={panel}
              role="dialog"
              aria-label="Control Center"
              className="cc-panel fixed right-3 top-[68px] z-[60] max-h-[calc(100dvh-80px)] w-[min(390px,calc(100vw-24px))] origin-top-right animate-cc overflow-y-auto rounded-[28px] p-3 scrollbar-none"
            >
              <div className="grid grid-cols-4 gap-2.5">
                {/* Sky and theme */}
                <div
                  className={cn(
                    "cc-sky relative col-span-2 row-span-2 flex flex-col overflow-hidden rounded-[22px] p-3 text-white",
                    `cc-sky-${phase}`,
                  )}
                >
                  <span className="cc-sky-orb" aria-hidden />
                  <p className="relative text-[11px] font-bold uppercase tracking-wide text-white/75">
                    Sky
                  </p>
                  <p className="relative font-display text-h3 font-[600] leading-tight [text-shadow:0_1px_8px_rgb(0_0_0/0.25)]">
                    {phaseNames[phase]}
                  </p>
                  <div className="relative mt-auto flex items-end justify-between gap-1">
                    <ThemeDial size={112} className="-mb-2 -ml-2" />
                    <button
                      type="button"
                      aria-pressed={theme === "auto"}
                      onClick={(e) =>
                        setTheme("auto", { x: e.clientX, y: e.clientY })
                      }
                      className={cn(
                        "mb-1 flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold backdrop-blur-md transition-colors",
                        theme === "auto"
                          ? "bg-white text-[#1c1f5e] shadow"
                          : "bg-white/20 text-white hover:bg-white/30",
                      )}
                      title="Follow my clock"
                    >
                      <Wand2 className="size-3.5" aria-hidden />
                      Auto
                    </button>
                  </div>
                </div>
                {/* Weather */}
                <Tile className="col-span-2">
                  <button
                    type="button"
                    onClick={() => setWxOpen(!wxOpen)}
                    aria-expanded={wxOpen}
                    className="flex w-full items-center gap-3 text-left"
                  >
                    <span className="text-[26px] leading-none" aria-hidden>
                      {WX_ICON[weather]}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">
                        Weather
                      </span>
                      <span className="block truncate font-bold">
                        {weatherNames[weather]}
                      </span>
                    </span>
                  </button>
                </Tile>
                {/* Focus timer */}
                <Tile className="col-span-2">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        focus.mode === "idle" ? startFocus() : stopFocus()
                      }
                      aria-label={
                        focus.mode === "idle"
                          ? "Start a 25-minute focus session"
                          : "Stop the timer"
                      }
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-full",
                        focus.mode !== "idle"
                          ? "bg-warn text-white"
                          : "cc-round",
                      )}
                    >
                      {focus.mode === "idle" ? (
                        <Timer className="size-4" aria-hidden />
                      ) : (
                        <X className="size-4" aria-hidden />
                      )}
                    </button>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">
                        {focus.mode === "break" ? "Break" : "Focus"}
                      </span>
                      <span className="block font-display text-body font-[600] tabular">
                        {focus.mode === "idle" ? "25:00" : `${mm}:${ss}`}
                      </span>
                    </span>
                  </div>
                </Tile>

                {wxOpen ? (
                  <Tile className="col-span-4">
                    <div
                      role="radiogroup"
                      aria-label="Weather"
                      className="grid grid-cols-4 gap-1.5"
                    >
                      {(
                        [
                          "auto",
                          "clear",
                          "cloudy",
                          "rain",
                          "snow",
                          "fog",
                          "storm",
                        ] as WeatherChoice[]
                      ).map((w) => (
                        <button
                          key={w}
                          type="button"
                          role="radio"
                          aria-checked={weatherChoice === w}
                          onClick={() => setWeather(w)}
                          className={cn(
                            "flex flex-col items-center rounded-xl py-1.5 text-[11px] font-bold",
                            weatherChoice === w
                              ? "bg-white text-[#1c1f5e] shadow-sm"
                              : "text-fg-2 hover:bg-black/5 dark:hover:bg-white/10",
                          )}
                        >
                          <span className="text-lg" aria-hidden>
                            {WX_ICON[w]}
                          </span>
                          {w === "auto"
                            ? "Auto"
                            : weatherNames[w]
                                .replace("Thunderstorm", "Storm")
                                .replace("Clear skies", "Clear")}
                        </button>
                      ))}
                    </div>
                  </Tile>
                ) : null}

                {/* Calm music: play, pause and both volumes in one place */}
                <Tile className="col-span-4 grid gap-2">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setAmbient({ on: !amb.on })}
                      aria-pressed={amb.on}
                      aria-label={
                        amb.on ? "Pause calm music" : "Play calm music"
                      }
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-full",
                        amb.on ? "bg-brand text-white" : "cc-round",
                      )}
                    >
                      {amb.on ? (
                        <Pause className="size-4" aria-hidden />
                      ) : (
                        <Play className="ml-0.5 size-4" aria-hidden />
                      )}
                    </button>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">
                        Calm music
                      </span>
                      <span className="block truncate text-small font-bold">
                        {amb.on
                          ? `Playing · ${phaseNames[phase].toLowerCase()} sounds`
                          : "Paused"}
                      </span>
                    </span>
                    {amb.on ? (
                      <span className="flex h-4 items-end gap-0.5" aria-hidden>
                        {[0, 1, 2, 3].map((k) => (
                          <span
                            key={k}
                            className="animate-eq h-full w-[3px] rounded-full bg-brand"
                            style={{ animationDelay: `${k * 0.15}s` }}
                          />
                        ))}
                      </span>
                    ) : null}
                  </div>
                  <Slider
                    value={amb.music}
                    onChange={(v) => setAmbient({ music: v, on: true })}
                    icon={Headphones}
                    label="Music volume"
                  />
                  <Slider
                    value={amb.nature}
                    onChange={(v) => setAmbient({ nature: v, on: true })}
                    icon={Volume2}
                    label="Nature volume"
                  />
                </Tile>

                {/* Comfort */}
                <Tile className="col-span-4 grid grid-cols-3 gap-1 py-3">
                  <RoundToggle
                    on={Boolean(s?.sound)}
                    onClick={() => setSound(!s?.sound)}
                    label="Sound effects"
                    icon={Sparkles}
                  />
                  <RoundToggle
                    on={large}
                    onClick={() => setPref(TEXT_KEY, !large)}
                    label="Larger text"
                    icon={Type}
                  />
                  <RoundToggle
                    on={calm}
                    onClick={() => setPref(MOTION_KEY, !calm)}
                    label="Calm motion"
                    icon={MoveDiagonal}
                  />
                </Tile>

                <Link
                  href="/settings"
                  onClick={() => setOpen(false)}
                  className="col-span-4 justify-self-end px-2 pb-0.5 text-small font-bold text-fg-2 hover:text-fg"
                >
                  All settings
                </Link>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Feather, Flame, Headphones, Moon as MoonIcon, MoveDiagonal, Pause, Play, Sparkles, SlidersHorizontal, Sun, Timer, Type, Volume2, Wand2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useTheme } from "./preview";
import { placeNames, phaseNames, weatherNames, type Place, type WeatherChoice } from "@/lib/theme";
import { setAmbient, useAmbient } from "@/components/studio/ambient";
import { MOTION_KEY, TEXT_KEY, setPref, usePref } from "@/lib/prefs";
import { FocusWatcher, startFocus, stopFocus, useFocus } from "@/lib/focus";
import { useLearner, setSound } from "@/lib/learner-store";
import { dailyXpGoal, today } from "@/lib/progress";
import { useToast } from "@/components/ui/overlays";

const WX_ICON: Record<string, string> = { clear: "☀️", cloudy: "☁️", rain: "🌧️", snow: "❄️", fog: "🌫️", storm: "⛈️", auto: "🔄" };

function Tile({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("cc-tile rounded-[22px] p-3", className)}>{children}</div>;
}

function RoundToggle({ on, onClick, label, icon: Icon }: { on: boolean; onClick: () => void; label: string; icon: typeof Sun }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className="flex flex-col items-center gap-1.5 text-center">
      <span className={cn("grid size-12 place-items-center rounded-full transition-colors", on ? "bg-brand text-white shadow-[0_6px_18px_-6px_rgb(51_70_255/0.8)]" : "cc-round text-fg")}>
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="text-[11px] font-bold leading-tight text-fg-2">{label}</span>
    </button>
  );
}

function Slider({ value, onChange, icon: Icon, label }: { value: number; onChange: (v: number) => void; icon: typeof Sun; label: string }) {
  return (
    <label className="cc-slider relative flex h-11 items-center overflow-hidden rounded-full">
      <span className="cc-slider-fill absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.max(14, value * 100)}%` }} />
      <Icon className="cc-ink relative ml-3.5 size-4" aria-hidden />
      <span className="cc-ink relative ml-2 text-[12px] font-bold">{label.replace(" volume", "")}</span>
      <span className="relative ml-auto mr-4 text-[12px] font-bold tabular text-fg-2">{Math.round(value * 100)}%</span>
      <input type="range" min={0} max={1} step={0.05} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} className="absolute inset-0 cursor-pointer opacity-0" />
    </label>
  );
}

/** Mac-style Control Center: sky, weather, place, calm music, focus timer, comfort settings and today. */
export function ControlCenter() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { theme, setTheme, phase, weather, weatherChoice, setWeather, place, placeChoice, setPlace } = useTheme();
  const amb = useAmbient();
  const calm = usePref(MOTION_KEY);
  const large = usePref(TEXT_KEY);
  const focus = useFocus();
  const s = useLearner();
  const { toast } = useToast();
  const [sub, setSub] = useState<null | "weather" | "place">(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (panel.current?.contains(e.target as Node) || button.current?.contains(e.target as Node)) return;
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
      toast(mode === "focus" ? { title: "Focus session complete: +10 XP", body: "Take a 5-minute break. Stretch, drink some water.", tone: "ok" } : { title: "Break over", body: "Ready for another focus session?", tone: "info" });
    },
    [toast],
  );

  const goal = dailyXpGoal(s?.profile ?? null);
  const xpToday = s ? today(s).xp : 0;
  const pct = Math.min(1, xpToday / goal);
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
        className={cn("relative grid size-10 place-items-center rounded-full transition-colors hover:bg-subtle", open ? "bg-subtle text-fg" : "text-fg-2 hover:text-fg")}
      >
        <SlidersHorizontal className="size-5" aria-hidden />
        {focus.mode !== "idle" ? <span className="absolute right-1 top-1 size-2 animate-pulse rounded-full bg-warn" aria-hidden /> : null}
      </button>
      {open ? createPortal(
        <div ref={panel} role="dialog" aria-label="Control Center" className="cc-panel fixed right-3 top-[68px] z-[60] max-h-[calc(100dvh-80px)] w-[min(390px,calc(100vw-24px))] origin-top-right animate-cc overflow-y-auto rounded-[28px] p-3 scrollbar-none">
          <div className="grid grid-cols-4 gap-2.5">
            {/* Sky and theme */}
            <div className={cn("cc-sky relative col-span-2 row-span-2 flex flex-col overflow-hidden rounded-[22px] p-3 text-white", `cc-sky-${phase}`)}>
              <span className="cc-sky-orb" aria-hidden />
              <p className="relative text-[11px] font-bold uppercase tracking-wide text-white/75">Sky</p>
              <p className="relative font-display text-h3 font-[600] leading-tight [text-shadow:0_1px_8px_rgb(0_0_0/0.25)]">{phaseNames[phase]}</p>
              <p className="relative text-caption font-semibold text-white/85">{placeNames[place].city}</p>
              <div role="radiogroup" aria-label="Sky and theme" className="relative mt-auto grid grid-cols-3 gap-1 rounded-2xl bg-white/20 p-1 backdrop-blur-md">
                {(
                  [
                    ["auto", Wand2, "Auto"],
                    ["light", Sun, "Day"],
                    ["dark", MoonIcon, "Night"],
                  ] as const
                ).map(([v, Icon, label]) => (
                  <button key={v} type="button" role="radio" aria-checked={theme === v} onClick={(e) => setTheme(v, { x: e.clientX, y: e.clientY })} className={cn("flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-bold transition-colors", theme === v ? "bg-white text-[#1c1f5e] shadow" : "text-white/90 hover:bg-white/15")}>
                    <Icon className="size-4" aria-hidden />
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {/* Weather */}
            <Tile className="col-span-2">
              <button type="button" onClick={() => setSub(sub === "weather" ? null : "weather")} aria-expanded={sub === "weather"} className="flex w-full items-center gap-3 text-left">
                <span className="text-[26px] leading-none" aria-hidden>
                  {WX_ICON[weather]}
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">Weather</span>
                  <span className="block truncate font-bold">{weatherNames[weather]}</span>
                </span>
              </button>
            </Tile>
            {/* Calm music */}
            <Tile className="col-span-2">
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setAmbient({ on: !amb.on })} aria-pressed={amb.on} aria-label={amb.on ? "Pause calm music" : "Play calm music"} className={cn("grid size-10 shrink-0 place-items-center rounded-full", amb.on ? "bg-brand text-white" : "cc-round")}>
                  {amb.on ? <Pause className="size-4" aria-hidden /> : <Play className="ml-0.5 size-4" aria-hidden />}
                </button>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">Calm music</span>
                  <span className="block truncate text-small font-bold">{amb.on ? "Playing" : "Off"}</span>
                </span>
              </div>
            </Tile>

            {sub ? (
              <Tile className="col-span-4">
                {sub === "weather" ? (
                  <div role="radiogroup" aria-label="Weather" className="grid grid-cols-4 gap-1.5">
                    {(["auto", "clear", "cloudy", "rain", "snow", "fog", "storm"] as WeatherChoice[]).map((w) => (
                      <button key={w} type="button" role="radio" aria-checked={weatherChoice === w} onClick={() => setWeather(w)} className={cn("flex flex-col items-center rounded-xl py-1.5 text-[11px] font-bold", weatherChoice === w ? "bg-white text-[#1c1f5e]" : "text-fg-2 hover:bg-black/5 dark:hover:bg-white/10")}>
                        <span className="text-lg" aria-hidden>
                          {WX_ICON[w]}
                        </span>
                        {w === "auto" ? "Auto" : weatherNames[w].replace("Thunderstorm", "Storm").replace("Clear skies", "Clear")}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div role="radiogroup" aria-label="Place" className="grid grid-cols-5 gap-1.5">
                    {(["auto", "london", "edinburgh", "oxford", "cambridge"] as const).map((p) => (
                      <button key={p} type="button" role="radio" aria-checked={placeChoice === p} onClick={() => setPlace(p)} className={cn("rounded-xl px-1 py-2 text-[11px] font-bold", placeChoice === p ? "bg-white text-[#1c1f5e]" : "text-fg-2 hover:bg-black/5 dark:hover:bg-white/10")}>
                        {p === "auto" ? "Auto" : placeNames[p as Place].city}
                      </button>
                    ))}
                  </div>
                )}
              </Tile>
            ) : null}

            {/* Place and focus */}
            <Tile className="col-span-2">
              <button type="button" onClick={() => setSub(sub === "place" ? null : "place")} aria-expanded={sub === "place"} className="flex w-full items-center gap-3 text-left">
                <span className="grid size-10 shrink-0 place-items-center rounded-full cc-round" aria-hidden>
                  🏛️
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">{placeChoice === "auto" ? "Today in" : "View"}</span>
                  <span className="block truncate font-bold">{placeNames[place].city}</span>
                </span>
              </button>
            </Tile>
            <Tile className="col-span-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => (focus.mode === "idle" ? startFocus() : stopFocus())}
                  aria-label={focus.mode === "idle" ? "Start a 25-minute focus session" : "Stop the timer"}
                  className={cn("grid size-10 shrink-0 place-items-center rounded-full", focus.mode !== "idle" ? "bg-warn text-white" : "cc-round")}
                >
                  {focus.mode === "idle" ? <Timer className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
                </button>
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">{focus.mode === "break" ? "Break" : "Focus"}</span>
                  <span className="block font-display text-body font-[600] tabular">{focus.mode === "idle" ? "25:00" : `${mm}:${ss}`}</span>
                </span>
              </div>
            </Tile>

            {/* Volumes */}
            <Tile className="col-span-4 grid gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wide text-fg-3">Sound</p>
              <Slider value={amb.music} onChange={(v) => setAmbient({ music: v, on: true })} icon={Headphones} label="Music volume" />
              <Slider value={amb.nature} onChange={(v) => setAmbient({ nature: v, on: true })} icon={Volume2} label="Nature volume" />
            </Tile>

            {/* Round toggles */}
            <Tile className="col-span-4 grid grid-cols-4 gap-1 py-3">
              <RoundToggle on={Boolean(s?.sound)} onClick={() => setSound(!s?.sound)} label="Sound effects" icon={Sparkles} />
              <RoundToggle on={large} onClick={() => setPref(TEXT_KEY, !large)} label="Larger text" icon={Type} />
              <RoundToggle on={calm} onClick={() => setPref(MOTION_KEY, !calm)} label="Calm motion" icon={MoveDiagonal} />
              <RoundToggle on={amb.on} onClick={() => setAmbient({ on: !amb.on })} label="Music" icon={Headphones} />
            </Tile>

            {/* Today */}
            <Tile className="col-span-2 flex items-center gap-3">
              <svg viewBox="0 0 36 36" className="size-11 shrink-0 -rotate-90" aria-hidden>
                <circle cx="18" cy="18" r="15" fill="none" strokeWidth="4" className="stroke-black/10 dark:stroke-white/15" />
                <circle cx="18" cy="18" r="15" fill="none" strokeWidth="4" stroke="url(#ccring)" strokeLinecap="round" strokeDasharray={`${pct * 94.2} 94.2`} />
                <defs>
                  <linearGradient id="ccring">
                    <stop offset="0" stopColor="#2ee6c5" />
                    <stop offset="1" stopColor="#3346ff" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">Today</span>
                <span className="block text-small font-bold tabular">
                  {xpToday}/{goal} XP
                </span>
              </span>
            </Tile>
            <Tile className="col-span-2 flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#ff8a2e]/20 text-[#ff8a2e]">
                <Flame className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">Streak</span>
                <span className="block text-small font-bold tabular">{s?.streak ?? 0} days</span>
              </span>
            </Tile>

            {/* Quick links */}
            <div className="col-span-4 grid grid-cols-3 gap-2.5">
              {[
                { href: "/books", label: "Books", icon: BookOpen },
                { href: "/studio", label: "Studio", icon: Feather },
                { href: "/settings", label: "Settings", icon: SlidersHorizontal },
              ].map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="cc-tile flex items-center justify-center gap-2 rounded-[18px] py-2.5 text-small font-bold">
                  <l.icon className="size-4" aria-hidden /> {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>,
        document.body,
      )
      : null}
    </>
  );
}

"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  Headphones,
  MoveDiagonal,
  Pause,
  Play,
  Sparkles,
  Sun,
  Timer,
  Type,
  Volume2,
  Wand2,
  X,
  SlidersHorizontal,
  ArrowUp,
  ArrowDown,
  Minus,
  Plus,
  Lock,
  Check,
} from "lucide-react";
import { StreakIcon } from "@/components/art/symbols";
import { currentLesson, dailyXpGoal, liveStreak, studiedToday } from "@/lib/progress";
import { dayKey } from "@/lib/dates";
import { anyPasskey, lockNow } from "@/lib/accounts";
import { BookA, Mic, RotateCcw, BookOpenText } from "lucide-react";
import { cn } from "@/lib/cn";
import { playSfx } from "@/lib/sfx";
import { SCENE_INFO, SCENES_BY_COURSE, setLife, setScene, useLife, useScene } from "@/lib/scene-pref";
import { courseFor } from "@/lib/courses";
import { disableLiveWeather, enableLiveWeather, readLiveWeather, type LiveWeather } from "@/lib/live-weather";
import { usePathname } from "next/navigation";
import { ThemeToggle, useTheme } from "./preview";
import { phaseNames, weatherNames, type WeatherChoice } from "@/lib/theme";
import { setAmbient, useAmbient } from "@/components/studio/ambient";
import { MOTION_KEY, TEXT_KEY, setPref, usePref } from "@/lib/prefs";
import { FocusWatcher, startFocus, stopFocus, useFocus } from "@/lib/focus";
import { useLearner, setSound } from "@/lib/learner-store";
import { useToast } from "@/components/ui/overlays";

/* The tiles, and the learner's own arrangement of them (Edit: move, remove, add back). */
type ModId = "sky" | "weather" | "focus" | "view" | "today" | "music" | "comfort" | "shortcuts" | "lock";
const MODULES: { id: ModId; name: string; span: string }[] = [
  { id: "sky", name: "Sky and theme", span: "col-span-2 row-span-2" },
  { id: "weather", name: "Weather", span: "col-span-2" },
  { id: "focus", name: "Focus timer", span: "col-span-2" },
  { id: "view", name: "View and city", span: "col-span-4" },
  { id: "today", name: "Today", span: "col-span-4" },
  { id: "music", name: "Calm music", span: "col-span-4" },
  { id: "comfort", name: "Comfort", span: "col-span-4" },
  { id: "shortcuts", name: "Shortcuts", span: "col-span-4" },
  { id: "lock", name: "Lock Wisdawn", span: "col-span-4" },
];
const CC_KEY = "wisdawn-cc";
const DEFAULT_LAYOUT = { order: MODULES.map((m) => m.id), hidden: [] as ModId[] };
type Layout = typeof DEFAULT_LAYOUT;
const ccListeners = new Set<() => void>();
let ccRaw = "";
let ccSnap: Layout = DEFAULT_LAYOUT;
function readLayout(): Layout {
  const raw = localStorage.getItem(CC_KEY) ?? "";
  if (raw !== ccRaw) {
    ccRaw = raw;
    try {
      const v = JSON.parse(raw) as Partial<Layout>;
      const known = new Set(MODULES.map((m) => m.id));
      const order = (v.order ?? []).filter((id) => known.has(id));
      // New tiles added in an update appear at the end.
      for (const m of MODULES) if (!order.includes(m.id)) order.push(m.id);
      ccSnap = { order, hidden: (v.hidden ?? []).filter((id) => known.has(id)) };
    } catch {
      ccSnap = DEFAULT_LAYOUT;
    }
  }
  return ccSnap;
}
function writeLayout(l: Layout) {
  localStorage.setItem(CC_KEY, JSON.stringify(l));
  ccListeners.forEach((fn) => fn());
}
function useLayout() {
  return useSyncExternalStore(
    (fn) => {
      ccListeners.add(fn);
      return () => ccListeners.delete(fn);
    },
    readLayout,
    () => DEFAULT_LAYOUT,
  );
}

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


/** The weather choices, opened right under the Weather tile. "Live" uses the real weather outside. */
function WeatherPicker({
  choice,
  onPick,
  onLive,
  live,
}: {
  choice: WeatherChoice;
  onPick: (w: WeatherChoice) => void;
  onLive: (w: LiveWeather | null) => void;
  live: LiveWeather | null;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const toggleLive = async () => {
    if (live) {
      disableLiveWeather();
      onLive(null);
      onPick("auto");
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      const w = await enableLiveWeather();
      onLive(w);
      onPick("auto");
      playSfx("pop");
    } catch (e) {
      setNote((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Tile className="col-span-4 grid gap-2 animate-rise">
      <button
        type="button"
        role="switch"
        aria-checked={Boolean(live)}
        disabled={busy}
        onClick={toggleLive}
        className={cn(
          "flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-small font-bold transition-colors",
          live ? "bg-brand text-white" : "cc-round",
        )}
      >
        <span className="min-w-0">
          <span className="block">{busy ? "Finding your weather…" : live ? `Live: ${live.temp}° ${weatherNames[live.weather]}` : "Use my local weather"}</span>
          <span className={cn("block text-[11px] font-semibold", live ? "text-white/80" : "text-fg-3")}>
            {live ? "From your location, updated every 30 minutes" : "Shows the real sky outside (asks for your location once)"}
          </span>
        </span>
        <span className="text-lg" aria-hidden>
          📍
        </span>
      </button>
      {note ? <p className="px-1 text-[11.5px] font-semibold text-bad">{note}</p> : null}
      <div role="radiogroup" aria-label="Weather" className="grid grid-cols-4 gap-1.5">
        {(["auto", "clear", "cloudy", "rain", "snow", "fog", "storm"] as WeatherChoice[]).map((w) => (
          <button
            key={w}
            type="button"
            role="radio"
            aria-checked={choice === w}
            onClick={() => onPick(w)}
            className={cn(
              "flex flex-col items-center rounded-xl py-1.5 text-[11px] font-bold",
              choice === w ? "bg-white text-[#1c1f5e] shadow-sm" : "text-fg-2 hover:bg-black/5 dark:hover:bg-white/10",
            )}
          >
            <span className="text-lg" aria-hidden>
              {WX_ICON[w]}
            </span>
            {w === "auto" ? (live ? "Live" : "Auto") : weatherNames[w].replace("Thunderstorm", "Storm").replace("Clear skies", "Clear")}
          </button>
        ))}
      </div>
    </Tile>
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
  const life = useLife();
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
  const [live, setLive] = useState<LiveWeather | null>(readLiveWeather);
  const course = courseFor(usePathname());
  const sceneChoice = useScene(course.id);
  const places = SCENES_BY_COURSE[course.id] ?? [course.scene];
  const place = sceneChoice === "auto" ? course.scene : sceneChoice;
  const [editing, setEditing] = useState(false);
  const layout = useLayout();
  const goal = dailyXpGoal(s?.profile ?? null);
  const today = s ? (s.days[dayKey()]?.xp ?? 0) : 0;
  const next = useMemo(() => (s ? currentLesson(s) : null), [s]);
  const move = (id: ModId, by: number) => {
    const order = [...layout.order];
    const i = order.indexOf(id);
    const j = i + by;
    if (i < 0 || j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    writeLayout({ ...layout, order });
  };
  const hide = (id: ModId) => writeLayout({ ...layout, hidden: [...layout.hidden, id] });
  const show = (id: ModId) => writeLayout({ ...layout, hidden: layout.hidden.filter((h) => h !== id) });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (
        panel.current?.contains(e.target as Node) ||
        button.current?.contains(e.target as Node)
      )
        return;
      setOpen(false);
      setEditing(false);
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

  const renderModule = (id: ModId): ReactNode => {
    switch (id) {
      case "sky":
        return (
                <div
                  className={cn(
                    "cc-sky relative flex h-full flex-col overflow-hidden rounded-[22px] p-3 text-white",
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
                  <div className="relative mt-auto grid gap-2.5">
                    <span className="block h-[54px] w-[129px]">
                      <ThemeToggle className="origin-top-left scale-150" />
                    </span>
                    <span className="flex items-center justify-between gap-1">
                      <span className="flex gap-1" aria-hidden>
                        {(["morning", "day", "evening", "night"] as const).map((p) => (
                          <span key={p} className={cn("h-1.5 rounded-full transition-all", phase === p ? "w-4 bg-white" : "w-1.5 bg-white/45")} />
                        ))}
                      </span>
                      <button
                        type="button"
                        aria-pressed={theme === "auto"}
                        onClick={(e) => setTheme("auto", { x: e.clientX, y: e.clientY })}
                        className={cn(
                          "flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold backdrop-blur-md transition-colors",
                          theme === "auto" ? "bg-white text-[#1c1f5e] shadow" : "bg-white/20 text-white hover:bg-white/30",
                        )}
                        title="Follow my clock"
                      >
                        <Wand2 className="size-3.5" aria-hidden />
                        Auto
                      </button>
                    </span>
                  </div>
                </div>
        );
      case "weather":
        return (
                <Tile className="h-full">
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
                        Weather{live ? " · live" : ""}
                      </span>
                      <span className="block truncate font-bold">
                        {live && weatherChoice === "auto" ? `${live.temp}° ${weatherNames[weather]}` : weatherNames[weather]}
                      </span>
                    </span>
                  </button>
                </Tile>
        );
      case "view":
        return (
                <Tile className="grid gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">
                        View · {course.name}
                      </span>
                      <span className="block truncate font-bold">{SCENE_INFO[place].name}</span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={life}
                      onClick={() => {
                        playSfx("switch");
                        setLife(!life);
                      }}
                      className={cn(
                        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12px] font-bold transition-colors",
                        life ? "bg-brand text-white" : "cc-round",
                      )}
                      title="Boats, birds, planes, lanterns and traffic"
                    >
                      <Sparkles className="size-3.5" aria-hidden />
                      Live city
                    </button>
                  </div>
                  <div role="radiogroup" aria-label={`Places for ${course.name}`} className="grid grid-cols-2 gap-1.5">
                    {places.map((p) => {
                      const on = place === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => setScene(course.id, p === course.scene ? "auto" : p)}
                          className={cn(
                            "flex h-10 min-w-0 items-center gap-2 rounded-xl px-2.5 text-left text-[12.5px] font-bold transition-colors",
                            on ? "bg-brand text-white shadow-[0_6px_16px_-8px_rgb(51_70_255/0.9)]" : "cc-round hover:brightness-105",
                          )}
                        >
                          <span className="text-[15px] leading-none" aria-hidden>
                            {SCENE_INFO[p].icon}
                          </span>
                          <span className="truncate">{SCENE_INFO[p].name}</span>
                        </button>
                      );
                    })}
                  </div>
                  {places.length === 1 ? (
                    <p className="text-[11.5px] font-semibold text-fg-3">
                      {course.name} is set in {SCENE_INFO[places[0]].name}. Open another course to see its places.
                    </p>
                  ) : null}
                </Tile>
        );
      case "focus":
        return (
                <Tile className="h-full">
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
        );
      case "music":
        return (
                <Tile className="grid gap-2">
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
        );
      case "comfort":
        return (
                <Tile className="grid grid-cols-3 gap-1 py-3">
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
        );
      case "today":
        return (
          <Tile className="flex items-center gap-3">
            <span className="relative grid size-12 shrink-0 place-items-center">
              <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="5" />
                <circle cx="24" cy="24" r="20" fill="none" stroke="var(--brand)" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${125.6 * Math.min(1, today / goal)} 126`} />
              </svg>
              <span className="text-[11px] font-extrabold tabular">{Math.min(100, Math.round((today / goal) * 100))}%</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">Today</span>
              <span className="flex items-center gap-1.5 text-small font-bold">
                {today}/{goal} XP
                <span className="text-fg-3">·</span>
                <StreakIcon lit={s ? studiedToday(s) : false} />
                {s ? liveStreak(s) : 0}
              </span>
            </span>
            {next ? (
              <Link href={`/lesson/${next.id}`} onClick={() => setOpen(false)} className="liquid-btn liquid-brand inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-small font-bold text-white">
                Continue
              </Link>
            ) : null}
          </Tile>
        );
      case "shortcuts":
        return (
          <Tile className="grid grid-cols-4 gap-1">
            {[
              { href: "/dictionary", label: "Dictionary", icon: BookA },
              { href: "/review", label: "Review", icon: RotateCcw },
              { href: "/speak", label: "Speak", icon: Mic },
              { href: "/stories", label: "Stories", icon: BookOpenText },
            ].map((x) => (
              <Link key={x.href} href={x.href} onClick={() => setOpen(false)} className="flex flex-col items-center gap-1.5 rounded-xl py-1 text-[11px] font-bold text-fg-2 hover:text-fg">
                <span className="cc-round grid size-11 place-items-center rounded-full">
                  <x.icon className="size-5" strokeWidth={2.3} aria-hidden />
                </span>
                {x.label}
              </Link>
            ))}
          </Tile>
        );
      case "lock":
        return (
          <Tile className="flex items-center gap-3">
            <span className="cc-round grid size-10 shrink-0 place-items-center rounded-full">
              <Lock className="size-4" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">Privacy</span>
              <span className="block truncate text-small font-bold">{anyPasskey() ? "Lock with Face ID or fingerprint" : "Set up Face ID in Settings"}</span>
            </span>
            {anyPasskey() ? (
              <button type="button" onClick={() => { setOpen(false); lockNow(); }} className="cc-round h-9 shrink-0 rounded-full px-3.5 text-small font-bold">
                Lock now
              </button>
            ) : (
              <Link href="/settings" onClick={() => setOpen(false)} className="cc-round inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-small font-bold">
                Set up
              </Link>
            )}
          </Tile>
        );
    }
  };

  return (
    <>
      <FocusWatcher onDone={onDone} />
      <button
        ref={button}
        type="button"
        onClick={() => {
          playSfx(open ? "tap" : "whoosh");
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-label="Control Center"
        title="Control Center"
        className={cn(
          "dock-icon transition-colors",
          open && "!bg-[var(--dk-raised)] text-fg",
        )}
      >
        <SlidersHorizontal className="size-[18px]" aria-hidden />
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
              <div className="mb-2.5 flex items-center justify-between px-1">
                <p className="text-small font-bold text-fg-2">{editing ? "Move, remove or add tiles" : "Control Center"}</p>
                <button type="button" onClick={() => setEditing((e) => !e)} aria-pressed={editing} className={cn("inline-flex h-8 items-center gap-1 rounded-full px-3 text-small font-bold", editing ? "bg-brand text-white" : "cc-round")}>
                  {editing ? <Check className="size-3.5" aria-hidden /> : null}
                  {editing ? "Done" : "Edit"}
                </button>
              </div>
              <div className="grid grid-flow-dense grid-cols-4 gap-2.5">
                {layout.order
                  .filter((id) => !layout.hidden.includes(id))
                  .map((id, i, list) => {
                    const m = MODULES.find((x) => x.id === id)!;
                    return (
                      <Fragment key={id}>
                      <div className={cn("cc-mod relative", m.span, editing && "is-editing")}>
                        <div className={editing ? "pointer-events-none h-full select-none" : "h-full"} aria-hidden={editing || undefined}>
                          {renderModule(id)}
                        </div>
                        {editing ? (
                          <div className="absolute inset-0 flex items-start justify-between rounded-[22px] p-1.5">
                            <button type="button" onClick={() => hide(id)} aria-label={`Remove ${m.name}`} className="grid size-7 place-items-center rounded-full bg-[#ff5a5f] text-white shadow">
                              <Minus className="size-4" aria-hidden />
                            </button>
                            <span className="flex gap-1">
                              <button type="button" disabled={i === 0} onClick={() => move(id, -1)} aria-label={`Move ${m.name} earlier`} className="grid size-7 place-items-center rounded-full bg-white/90 text-[#1c1f5e] shadow disabled:opacity-40">
                                <ArrowUp className="size-4" aria-hidden />
                              </button>
                              <button type="button" disabled={i === list.length - 1} onClick={() => move(id, 1)} aria-label={`Move ${m.name} later`} className="grid size-7 place-items-center rounded-full bg-white/90 text-[#1c1f5e] shadow disabled:opacity-40">
                                <ArrowDown className="size-4" aria-hidden />
                              </button>
                            </span>
                          </div>
                        ) : null}
                      </div>
                      {id === "weather" && wxOpen && !editing ? <WeatherPicker choice={weatherChoice} onPick={setWeather} onLive={setLive} live={live} /> : null}
                      </Fragment>
                    );
                  })}
                {editing && layout.hidden.length ? (
                  <Tile className="col-span-4 grid gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-fg-3">Add back</span>
                    {layout.hidden.map((id) => (
                      <button key={id} type="button" onClick={() => show(id)} className="flex items-center gap-2 rounded-xl px-1 py-1 text-left text-small font-bold hover:bg-black/5 dark:hover:bg-white/10">
                        <span className="grid size-6 place-items-center rounded-full bg-[#2fb86a] text-white"><Plus className="size-3.5" aria-hidden /></span>
                        {MODULES.find((m) => m.id === id)?.name}
                      </button>
                    ))}
                  </Tile>
                ) : null}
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

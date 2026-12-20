"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  AudioLines,
  Headphones,
  Speaker,
  Music,
  MoveDiagonal,
  Pause,
  Play,
  Sparkles,
  Sun,
  Timer,
  Type,
  Volume2,
  X,
  SlidersHorizontal,
  ArrowUp,
  ArrowDown,
  Minus,
  Plus,
  Lock,
  Check,
  ChevronDown,
  Compass,
} from "lucide-react";
import { StreakIcon } from "@/components/art/symbols";
import { currentLesson, dailyXpGoal, liveStreak, studiedToday } from "@/lib/progress";
import { dayKey } from "@/lib/dates";
import { anyLock, lockNow } from "@/lib/accounts";
import { BookA, Mic, RotateCcw, BookOpenText } from "lucide-react";
import { cn } from "@/lib/cn";
import { SCENE_INFO, setLife, useLife, useScene } from "@/lib/scene-pref";
import { useActiveCourse } from "@/lib/active-course";
import { disableLiveWeather, enableLiveWeather, readLiveWeather, type LiveWeather } from "@/lib/live-weather";
import { usePathname } from "next/navigation";
import { useTheme } from "./preview";
import { useT } from "@/lib/i18n";
import { PlaceExplorer } from "./place-explorer";
import { openWis, setWisWake } from "@/components/wis/wis";
import { WAKE_KEY } from "@/components/wis/brain";
import { phaseNames, weatherNames, type WeatherChoice } from "@/lib/theme";
import { LevelBars, MOODS, setAmbient, useAmbient, type Mood } from "@/components/studio/ambient";
import { MOTION_KEY, TEXT_KEY, setPref, usePref } from "@/lib/prefs";
import { FocusWatcher, startFocus, stopFocus, useFocus } from "@/lib/focus";
import { FocusSheet, FocusTile } from "./focus-modes";
import { useLearner, setSound } from "@/lib/learner-store";
import { useToast } from "@/components/ui/overlays";
import { chooseOutput, rescanOutputs, useAudioOutputs } from "@/lib/audio-devices";
import { explainThenAsk } from "@/lib/permissions";
import { playSfx } from "@/lib/sfx";
import { Glyph } from "@/components/ui/glyph";

/**
 * Headphones and speakers: what sound is playing through, whether headphones are connected, the other outputs,
 * a test sound, and (where the browser can route sound) which output Wisdawn's learning sounds use.
 */
function OutputTile() {
  const o = useAudioOutputs();
  const [showAll, setShowAll] = useState(false);
  const head = Boolean(o.current?.headphones);
  const Icon = head ? Headphones : Speaker;
  return (
    <Tile className="grid gap-2.5">
      <div className="flex items-center gap-3">
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl text-white", head ? "bg-[var(--cc-on)]" : "bg-[#5e5ce6]")}>
          <Icon className="size-5" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">Sound plays through</span>
          <span className="block truncate text-[14px] font-bold">{o.current?.label ?? "This device's speakers"}</span>
        </span>
        <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold", head ? "bg-ok/15 text-ok" : "bg-fg/10 text-fg-2")}>
          {head ? "Headphones connected" : o.named ? "No headphones" : "Speakers"}
        </span>
      </div>
      {!o.supported ? (
        <p className="text-[12px] font-semibold text-fg-3">This browser does not show sound devices. Sound plays through your system&apos;s output; headphones work as usual.</p>
      ) : !o.named ? (
        <button
          type="button"
          onClick={async () => {
            if (await explainThenAsk("microphone")) rescanOutputs();
          }}
          className="h-9 rounded-xl bg-subtle text-[12.5px] font-bold text-ink hover:bg-muted"
        >
          Show device names (needs microphone permission)
        </button>
      ) : null}
      <div className="flex gap-2">
        <button type="button" onClick={() => playSfx("correct")} className="h-9 flex-1 rounded-xl bg-subtle text-[12.5px] font-bold hover:bg-muted">
          Test sound
        </button>
        {o.outputs.length > 1 ? (
          <button type="button" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)} className="h-9 flex-1 rounded-xl bg-subtle text-[12.5px] font-bold hover:bg-muted">
            {o.outputs.length} outputs
          </button>
        ) : null}
      </div>
      {showAll ? (
        <ul className="grid gap-1" aria-label="Sound outputs">
          {o.outputs.map((d) => (
            <li key={d.id}>
              <button
                type="button"
                disabled={!o.canRoute}
                onClick={() => chooseOutput(d.id)}
                aria-pressed={o.chosen === d.id}
                className={cn("flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[12.5px] font-semibold", o.chosen === d.id ? "bg-ink-soft" : "hover:bg-subtle", !o.canRoute && "cursor-default")}
              >
                {d.headphones ? <Headphones className="size-4 shrink-0" aria-hidden /> : <Speaker className="size-4 shrink-0" aria-hidden />}
                <span className="min-w-0 flex-1 truncate">{d.label}</span>
                {o.chosen === d.id ? <Check className="size-4 text-ink" aria-hidden /> : null}
              </button>
            </li>
          ))}
          <li className="px-1 pt-1 text-[11px] font-semibold text-fg-3">
            {o.canRoute ? "Learning sounds use the output you choose. Read-aloud voices use your system's output." : "Your browser uses the system's output for everything."}
          </li>
        </ul>
      ) : null}
    </Tile>
  );
}

/*
 * Rain that looks like rain: drops of different lengths, speeds and depths, falling at a slight wind angle and
 * starting at different moments, with near drops longer and brighter than far ones. Made once from a fixed seed.
 */
const DROPS = (() => {
  let seed = 7;
  const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  return Array.from({ length: 46 }, () => {
    const depth = r();
    return { left: r() * 110 - 5, delay: -r() * 1.2, dur: 0.45 + (1 - depth) * 0.5 + r() * 0.15, len: 7 + depth * 13, op: 0.25 + depth * 0.5, w: depth > 0.7 ? 1.5 : 1 };
  });
})();
function RainDrops({ heavy }: { heavy: boolean }) {
  return (
    <span className="cc-rain-drops" aria-hidden>
      {DROPS.slice(0, heavy ? 46 : 30).map((d, i) => (
        <i key={i} style={{ left: `${d.left}%`, height: d.len, width: d.w, opacity: d.op, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }} />
      ))}
    </span>
  );
}

/* The tiles, and the learner's own arrangement of them (Edit: move, remove, add back). */
type ModId = "connect" | "modes" | "focus" | "text" | "motion" | "wis" | "weather" | "sound" | "output" | "nowplaying" | "view" | "today" | "shortcuts" | "lock";
const MODULES: { id: ModId; name: string; span: string }[] = [
  { id: "connect", name: "Sound, music and live city", span: "col-span-2 row-span-2" },
  { id: "modes", name: "Focus", span: "col-span-2" },
  { id: "focus", name: "Focus timer", span: "col-span-2" },
  { id: "text", name: "Larger text", span: "col-span-1" },
  { id: "motion", name: "Calm motion", span: "col-span-1" },
  { id: "wis", name: "Wis", span: "col-span-4" },
  { id: "weather", name: "Sky and weather", span: "col-span-4" },
  { id: "sound", name: "Volume", span: "col-span-4" },
  { id: "output", name: "Headphones and speakers", span: "col-span-4" },
  { id: "nowplaying", name: "WisMusic", span: "col-span-4" },
  { id: "view", name: "Place", span: "col-span-4" },
  { id: "today", name: "Today", span: "col-span-4" },
  { id: "shortcuts", name: "Shortcuts", span: "col-span-4" },
  { id: "lock", name: "Lock Wisdawn", span: "col-span-4" },
];
const CC_KEY = "wisdawn-cc-v2";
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
      // Focus modes sit next to the timer, as on a phone, even in layouts saved before they existed.
      if (!order.includes("modes")) order.splice(Math.max(0, order.indexOf("focus")), 0, "modes");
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
              <Glyph e={WX_ICON[w]} size={18} />
            </span>
            {w === "auto" ? (live ? "Live" : "Auto") : weatherNames[w].replace("Thunderstorm", "Storm").replace("Clear skies", "Clear")}
          </button>
        ))}
      </div>
    </Tile>
  );
}

/** A row in the top-left group, like Wi-Fi or Bluetooth in a Mac's Control Center. */
function MacRow({ on, onClick, icon: Icon, label, status }: { on: boolean; onClick: () => void; icon: typeof Sun; label: string; status: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick} className="flex w-full items-center gap-2.5 rounded-xl px-1 py-1 text-left">
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-full transition-colors", on ? "bg-[var(--cc-on)] text-white" : "cc-round text-fg")}>
        <Icon className="size-[17px]" strokeWidth={2.2} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-bold leading-tight">{label}</span>
        <span className="block truncate text-[11.5px] font-semibold leading-tight text-fg-3">{status}</span>
      </span>
    </button>
  );
}

/** A small square module, like Stage Manager or Screen Mirroring on a Mac. */
function MacSquare({ on, onClick, icon: Icon, label }: { on: boolean; onClick: () => void; icon: typeof Sun; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick} title={label} className="cc-tile flex h-full w-full flex-col items-center justify-center gap-1 rounded-[18px] p-2">
      <span className={cn("grid size-8 place-items-center rounded-full transition-colors", on ? "bg-[var(--cc-on)] text-white" : "cc-round text-fg")}>
        <Icon className="size-[17px]" strokeWidth={2.2} aria-hidden />
      </span>
      <span className="max-w-full truncate text-[11px] font-bold leading-tight">{label}</span>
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
/**
 * `merged`: on feature pages, when the top bar folds on scroll, the Control Center joins the Dynamic Island as
 * its second bubble (dark, round, right beside it) and keeps working from there.
 */
export function ControlCenter({ merged = false }: { merged?: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [explore, setExplore] = useState(false);
  const life = useLife();
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { phase, weather, weatherChoice, setWeather } =
    useTheme();
  const amb = useAmbient();
  const calm = usePref(MOTION_KEY);
  const large = usePref(TEXT_KEY);
  const focus = useFocus();
  const [focusOpen, setFocusOpen] = useState(false);
  const s = useLearner();
  const { toast } = useToast();
  const [wxOpen, setWxOpen] = useState(false);
  const [live, setLive] = useState<LiveWeather | null>(readLiveWeather);
  const pathname = usePathname();
  const course = useActiveCourse();
  // A new page closes the panel (links inside it, like Continue, navigate).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  const sceneChoice = useScene(course.id);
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

  const closeExplore = useCallback(() => setExplore(false), []);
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
      case "weather": {
        const lw = weatherChoice === "auto" ? live : null;
        return (
          <button
            type="button"
            onClick={() => setWxOpen(!wxOpen)}
            aria-expanded={wxOpen}
            aria-label={`Sky and weather: ${phaseNames[phase]}, ${weatherNames[weather]}${lw ? `, ${lw.temp} degrees` : ""}. Change the weather`}
            className={cn("cc-sky relative flex h-[122px] w-full flex-col overflow-hidden rounded-[22px] p-3.5 text-left text-white", `cc-sky-${phase}`, `cc-wx-${weather}`)}
          >
            <span className="cc-sky-orb" aria-hidden />
            <span className="cc-sky-cloud c1" aria-hidden />
            <span className="cc-sky-cloud c2" aria-hidden />
            <span className="cc-sky-cloud c3" aria-hidden />
            <span className="cc-sky-fall" aria-hidden />
            {weather === "rain" || weather === "storm" ? <RainDrops heavy={weather === "storm"} /> : null}
            <span className="relative z-[1] text-[11px] font-bold uppercase tracking-wide text-white/85 [text-shadow:0_1px_6px_rgb(0_0_0/0.35)]">
              Sky · {lw?.place ?? SCENE_INFO[place].name}
            </span>
            <span className="relative z-[1] mt-0.5 font-display text-[30px] font-[700] leading-none [text-shadow:0_2px_12px_rgb(0_0_0/0.35)]">
              {lw ? `${lw.temp}°` : phaseNames[phase]}
            </span>
            <span className="relative z-[1] mt-auto flex items-center justify-between gap-2 text-[12.5px] font-bold [text-shadow:0_1px_6px_rgb(0_0_0/0.35)]">
              <span className="truncate">
                {weatherNames[weather]}
                {lw ? ` · ${phaseNames[phase]}` : ""}
                {lw?.hi !== undefined && lw?.lo !== undefined ? ` · H ${lw.hi}° L ${lw.lo}°` : ""}
              </span>
              <ChevronDown className={cn("size-4 shrink-0 transition-transform", wxOpen && "rotate-180")} aria-hidden />
            </span>
          </button>
        );
      }
      case "connect":
        return (
          <Tile className="grid h-full content-center gap-1.5 py-2.5">
            <MacRow on={s?.sound !== false} onClick={() => setSound(!(s?.sound !== false))} icon={Volume2} label="Sound effects" status={s?.sound !== false ? "On" : "Off"} />
            <MacRow on={amb.on} onClick={() => setAmbient({ on: !amb.on })} icon={Music} label="WisMusic" status={amb.on ? "Playing" : "Off"} />
            <MacRow on={life} onClick={() => setLife(!life)} icon={Sparkles} label="Live details" status={life ? SCENE_INFO[place].name : "Still"} />
          </Tile>
        );
      case "text":
        return <MacSquare on={large} onClick={() => setPref(TEXT_KEY, !large)} icon={Type} label="Larger text" />;
      case "motion":
        return <MacSquare on={calm} onClick={() => setPref(MOTION_KEY, !calm)} icon={MoveDiagonal} label="Calm motion" />;
      case "sound":
        return (
          <Tile className="grid gap-2">
            <span className="px-0.5 text-[12.5px] font-bold">Music</span>
            <div role="radiogroup" aria-label="Music mood" className="flex flex-wrap gap-1">
              {(Object.keys(MOODS) as Mood[]).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={(amb.mood ?? "calm") === k} title={MOODS[k].line} onClick={() => setAmbient({ mood: k, on: true })} className={cn("h-7 rounded-full px-2.5 text-[11.5px] font-bold", (amb.mood ?? "calm") === k ? "bg-[var(--cc-on)] text-white" : "bg-black/5 dark:bg-white/10")}>
                  {MOODS[k].name}
                </button>
              ))}
            </div>
            <Slider value={amb.music} onChange={(v) => setAmbient({ music: v, on: true })} icon={Headphones} label="Music volume" />
            <span className="px-0.5 text-[12.5px] font-bold">Nature sounds</span>
            <Slider value={amb.nature} onChange={(v) => setAmbient({ nature: v, on: true })} icon={Volume2} label="Nature volume" />
          </Tile>
        );
      case "output":
        return <OutputTile />;
      case "nowplaying":
        return (
          <Tile className="flex items-center gap-3">
            <span className={cn("grid size-12 shrink-0 place-items-center rounded-xl text-white shadow-sm", `cc-sky-${phase}`)} aria-hidden>
              <Music className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-bold">Wisdawn {MOODS[amb.mood ?? "calm"].name.toLowerCase()}</span>
              <span className="block truncate text-[11.5px] font-semibold text-fg-3">{amb.on ? `${phaseNames[phase]} sounds` : "Not playing"}</span>
            </span>
            {amb.on ? <LevelBars /> : null}
            <button
              type="button"
              onClick={() => setAmbient({ on: !amb.on })}
              aria-label={amb.on ? "Pause calm music" : "Play calm music"}
              className="grid size-9 shrink-0 place-items-center rounded-full text-fg hover:bg-black/5 dark:hover:bg-white/10"
            >
              {amb.on ? <Pause className="size-5 fill-current" aria-hidden /> : <Play className="ml-0.5 size-5 fill-current" aria-hidden />}
            </button>
          </Tile>
        );
      case "view":
        return (
          <button
            type="button"
            onClick={() => {
              setExplore(true);
              setOpen(false);
            }}
            className="cc-tile flex h-full w-full items-center gap-3 rounded-[18px] p-3 text-left"
            aria-label={`Place: ${SCENE_INFO[place].name}. Choose your course's place`}
          >
            <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl text-[22px] text-white shadow-sm", `cc-sky-${phase}`)} aria-hidden>
              <Glyph e={SCENE_INFO[place].icon} size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">Place</span>
              <span className="block truncate text-[14px] font-bold">{SCENE_INFO[place].name}</span>
            </span>
            <span className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-brand px-3 text-[12px] font-bold text-white">
              <Compass className="size-3.5" aria-hidden />
              Change
            </span>
          </button>
        );
      case "modes":
        return <FocusTile onOpen={() => setFocusOpen(true)} />;
      case "focus":
        return (
          <button
            type="button"
            onClick={() => (focus.mode === "idle" ? startFocus() : stopFocus())}
            aria-pressed={focus.mode !== "idle"}
            aria-label={focus.mode === "idle" ? "Start a 25-minute focus session" : "Stop the timer"}
            className="cc-tile flex h-full w-full items-center gap-2.5 rounded-[18px] p-3 text-left"
          >
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-full transition-colors", focus.mode !== "idle" ? "bg-[#5e5ce6] text-white" : "cc-round")}>
              {focus.mode === "idle" ? <Timer className="size-[17px]" aria-hidden /> : <X className="size-4" aria-hidden />}
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-bold leading-tight">{focus.mode === "break" ? "Break" : "Focus timer"}</span>
              <span className="block text-[11.5px] font-semibold leading-tight text-fg-3 tabular">{focus.mode === "idle" ? "25 minutes" : `${mm}:${ss} left`}</span>
            </span>
          </button>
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
      case "wis":
        return (
          <div className="cc-tile flex h-full w-full items-center gap-3 rounded-[18px] p-3">
            <button type="button" onClick={() => { setOpen(false); openWis(); }} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label="Talk to Wis">
              <span className="cc-round grid size-10 shrink-0 place-items-center rounded-full">
                <AudioLines className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">Wis</span>
                <span className="block truncate text-small font-bold">Ask anything, open or turn on anything</span>
              </span>
            </button>
            <WakeSwitch />
          </div>
        );
      case "lock":
        return (
          <Tile className="flex items-center gap-3">
            <span className="cc-round grid size-10 shrink-0 place-items-center rounded-full">
              <Lock className="size-4" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-bold uppercase tracking-wide text-fg-3">Privacy</span>
              <span className="block truncate text-small font-bold">{anyLock() ? "Lock with Face ID or fingerprint" : "Set up Face ID in Settings"}</span>
            </span>
            {anyLock() ? (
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
      <PlaceExplorer open={explore} onClose={closeExplore} />
      <button
        ref={button}
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setFocusOpen(false);
        }}
        aria-expanded={open}
        aria-label="Control Center"
        title="Control Center"
        className={cn(
          merged ? "cc-merged island island-rim grid size-[38px] place-items-center rounded-full text-white transition-transform active:scale-90" : "dock-icon transition-colors",
          open && (merged ? "ring-2 ring-white/50" : "!bg-[var(--dk-raised)] text-fg"),
        )}
      >
        <SlidersHorizontal className="size-[18px]" aria-hidden />
        {focus.mode !== "idle" ? <span className="absolute right-1 top-1 size-2 animate-pulse rounded-full bg-warn" aria-hidden /> : null}
      </button>
      {open
        ? createPortal(
            <div
              ref={panel}
              role="dialog"
              aria-label="Control Center"
              className="cc-panel fixed right-3 top-[68px] z-[60] max-h-[calc(100dvh-80px)] w-[min(390px,calc(100vw-24px))] origin-top-right animate-cc overflow-y-auto rounded-[28px] p-3 scrollbar-none"
            >
              <FocusSheet open={focusOpen} onClose={() => setFocusOpen(false)} />
              <div className="mb-2.5 flex items-center justify-between px-1">
                <p className="text-small font-bold text-fg-2">{editing ? "Move, remove or add tiles" : t("cc.title")}</p>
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

/** "Listen for Wis": say "Wis", "Hey Wis" or "Hello Wis" to call Wis without touching the screen. */
function WakeSwitch() {
  const on = useSyncExternalStore(
    (cb) => {
      window.addEventListener("wisdawn:wis-wake", cb);
      window.addEventListener("storage", cb);
      return () => {
        window.removeEventListener("wisdawn:wis-wake", cb);
        window.removeEventListener("storage", cb);
      };
    },
    () => {
      try {
        return localStorage.getItem(WAKE_KEY) === "on";
      } catch {
        return false;
      }
    },
    () => false,
  );
  const toggle = async () => {
    if (on) return setWisWake(false);
    try {
      // Asked from the tap, so Safari shows the microphone prompt.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setWisWake(true);
    } catch {
      setWisWake(false);
    }
  };
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => void toggle()} title="Say “Wis”, “Hey Wis” or “Hello Wis”" className={cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-small font-bold", on ? "bg-[var(--cc-on)] text-white" : "cc-round")}>
      <Mic className="size-3.5" aria-hidden /> {on ? "Listening for “Wis”" : "Say “Wis”"}
    </button>
  );
}


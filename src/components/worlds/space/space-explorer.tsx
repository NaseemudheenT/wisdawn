"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarClock, ExternalLink, Gauge, Info, List, Locate, Pause, Play, X } from "lucide-react";
import { BELT, PLANETS, SOURCES, SUN_FACTS, distanceAU, lightMinutes, periodDays, position, type Planet } from "@/data/space";
import { setQuality, useQuality, type Quality } from "@/lib/quality";
import { logActivity } from "@/lib/learner-store";
import { clearActivity, setActivity } from "@/lib/live-activity";
import { cn } from "@/lib/cn";
import type { SpaceControl } from "./space-scene";

const SpaceScene = dynamic(() => import("./space-scene"), { ssr: false, loading: () => <div className="absolute inset-0 grid place-items-center text-white/70">Loading the Solar System…</div> });

const fmt = (n: number, d = 0) => n.toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: d });
const SPEEDS: { label: string; days: number }[] = [
  { label: "Real time", days: 1 / 86400 },
  { label: "1 day a second", days: 1 },
  { label: "1 week a second", days: 7 },
  { label: "1 month a second", days: 30.44 },
  { label: "1 year a second", days: 365.25 },
];
const EARTH = PLANETS.find((p) => p.id === "earth")!;
type Body = { id: string; name: string };
const BODIES: Body[] = [{ id: "sun", name: "Sun" }, ...PLANETS.map((p) => ({ id: p.id, name: p.name })), { id: "belt", name: "Asteroid belt" }];

function dayLength(h: number) {
  const a = Math.abs(h);
  const t = a >= 48 ? `${fmt(a / 24, 1)} Earth days` : `${fmt(a, 1)} hours`;
  return h < 0 ? `${t}, spinning backwards` : t;
}

/** The space world: the planets where they really are today, time controls, and every body as text too. */
export function SpaceExplorer() {
  const q = useQuality();
  const ctl = useRef<SpaceControl>({ ms: 0, speed: 1, focus: null, paused: false, reduced: false, labels: {} });
  const [now, setNow] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const [text, setText] = useState(false);
  const [model, setModel] = useState(false);
  const seen = useRef(new Set<string>());

  useEffect(() => {
    const c = ctl.current;
    c.ms = Date.now();
    c.reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const t0 = window.setTimeout(() => {
      setNow(c.ms);
      if (c.reduced) {
        c.paused = true;
        setPaused(true);
      }
    }, 0);
    const i = window.setInterval(() => setNow(c.ms), 250);
    const vis = () => (c.paused = document.hidden || pausedRef.current);
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.clearTimeout(t0);
      window.clearInterval(i);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  const pausedRef = useRef(false);
  useEffect(() => {
    pausedRef.current = paused;
    ctl.current.paused = paused;
  }, [paused]);
  useEffect(() => {
    ctl.current.speed = SPEEDS[speed].days;
  }, [speed]);

  const open = (id: string) => {
    setPick(id);
    ctl.current.focus = id === "belt" ? null : id;
    if (!seen.current.has(id)) {
      seen.current.add(id);
      if (seen.current.size === 5) logActivity({ key: "space-tour-5", title: "Space: visited five worlds", xp: 15, seconds: 120 });
    }
  };
  const close = () => {
    setPick(null);
    ctl.current.focus = null;
  };
  const planet = PLANETS.find((p) => p.id === pick);
  const date = now ? new Date(now) : null;
  const dateText = date ? date.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "";
  useEffect(() => {
    const detail = planet && now ? `${planet.name} · ${fmt(position(planet, now).r, 2)} AU from the Sun` : dateText || "The Solar System";
    setActivity({ id: "space", icon: "🪐", title: "Space", detail, href: "/explore/space", priority: 2 });
  }, [planet, now, dateText]);
  useEffect(() => () => clearActivity("space"), []);

  const noGL = q.capability && !q.capability.webgl;
  return (
    <div className="grid gap-3">
      <div className="relative h-[min(78dvh,760px)] min-h-[460px] overflow-hidden rounded-[28px] bg-[#02030a] shadow-2xl" role="application" aria-label={`3D Solar System on ${dateText}. Drag to turn, scroll or pinch to zoom. Every planet is also a button, and the list is below.`}>
        {text || noGL ? null : <SpaceScene ctl={ctl} quality={q.quality} onPick={open} />}

        {/* labels: moved every frame by the scene */}
        {text || noGL ? null : (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {BODIES.map((b) => (
              <button
                key={b.id}
                ref={(el) => {
                  ctl.current.labels[b.id] = el;
                }}
                type="button"
                onClick={() => open(b.id)}
                className={cn("absolute left-0 top-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-bold text-white opacity-0 transition-colors", pick === b.id ? "bg-white text-[#02030a]" : "bg-black/45 hover:bg-white/25")}
              >
                {b.name}
              </button>
            ))}
          </div>
        )}

        {/* date */}
        <div className="pointer-events-none absolute left-3 top-3 rounded-2xl bg-black/40 px-4 py-3 text-white backdrop-blur-md sm:left-4 sm:top-4">
          <p className="text-caption font-bold text-white/70">{paused ? "Paused on" : speed === 0 ? "Now" : "Showing"}</p>
          <p className="font-display text-h3 font-[750] tabular-nums leading-tight">{dateText}</p>
          {planet && now ? (
            <p className="text-small font-semibold text-white/80">
              {planet.name}: {fmt(position(planet, now).r, 3)} AU from the Sun
              {planet.id !== "earth" ? ` · ${fmt(distanceAU(planet, EARTH, now), 2)} AU from Earth` : ""}
            </p>
          ) : null}
        </div>

        {/* controls */}
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center gap-2 sm:inset-x-4 sm:bottom-4">
          <button type="button" onClick={() => setPaused(!paused)} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 font-bold text-[#02030a]">
            {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />} {paused ? "Play" : "Pause"}
          </button>
          <label className="inline-flex h-11 items-center gap-2 rounded-full bg-black/45 px-3 text-small font-bold text-white backdrop-blur-md">
            <CalendarClock className="size-4" aria-hidden />
            <span className="sr-only">Speed of time</span>
            <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="bg-transparent font-bold outline-none [&>option]:text-black">
              {SPEEDS.map((s, i) => (
                <option key={s.label} value={i}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              ctl.current.ms = Date.now();
              setSpeed(0);
              setNow(ctl.current.ms);
            }}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-black/45 px-4 font-bold text-white backdrop-blur-md"
          >
            <Locate className="size-4" aria-hidden /> Today
          </button>
          <label className="inline-flex h-11 items-center gap-2 rounded-full bg-black/45 px-3 text-small font-bold text-white backdrop-blur-md">
            <Gauge className="size-4" aria-hidden />
            <span className="sr-only">Visual quality</span>
            <select value={q.auto ? "auto" : q.quality} onChange={(e) => setQuality(e.target.value === "auto" ? null : (e.target.value as Quality))} className="bg-transparent font-bold outline-none [&>option]:text-black">
              <option value="auto">Auto ({q.quality})</option>
              <option value="high">High</option>
              <option value="balanced">Balanced</option>
              <option value="efficient">Efficient</option>
            </select>
          </label>
          <button type="button" onClick={() => setText(!text)} aria-pressed={text} className="inline-flex h-11 items-center gap-2 rounded-full bg-black/45 px-4 font-bold text-white backdrop-blur-md">
            <List className="size-4" aria-hidden /> {text ? "Show 3D" : "Text version"}
          </button>
          {pick ? (
            <button type="button" onClick={close} className="inline-flex h-11 items-center gap-2 rounded-full bg-black/45 px-4 font-bold text-white backdrop-blur-md">
              Whole system
            </button>
          ) : null}
        </div>

        {text || noGL ? (
          <div className="absolute inset-0 overflow-y-auto bg-[#02030a] p-5 pt-32 text-white">
            {noGL ? <p className="mb-3 rounded-xl bg-white/10 p-3 text-small font-semibold">This device can&apos;t show 3D, so here is the Solar System as text.</p> : null}
            <ul className="grid gap-2 sm:grid-cols-2">
              {BODIES.map((b) => {
                const pl = PLANETS.find((p) => p.id === b.id);
                return (
                  <li key={b.id}>
                    <button type="button" onClick={() => open(b.id)} className="w-full rounded-2xl bg-white/8 p-3 text-left">
                      <b>{b.name}</b>
                      <span className="block text-small text-white/75">{pl && now ? `${fmt(position(pl, now).r, 2)} AU from the Sun on this date, a year of ${fmt(periodDays(pl))} days` : b.id === "sun" ? "Our star, at the centre" : `${BELT.inner}–${BELT.outer} AU from the Sun`}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        <AnimatePresence>
          {pick ? (
            <motion.aside
              key={pick}
              role="dialog"
              aria-modal="false"
              aria-label={BODIES.find((b) => b.id === pick)?.name}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute bottom-20 right-3 top-3 z-10 w-[min(380px,calc(100%-24px))] overflow-y-auto rounded-3xl bg-[#080b1a]/88 p-5 text-white shadow-2xl backdrop-blur-xl sm:right-4"
            >
              <button type="button" aria-label="Close" onClick={close} className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/10" autoFocus>
                <X className="size-4" aria-hidden />
              </button>
              {planet ? <PlanetCard pl={planet} now={now} /> : pick === "sun" ? <Facts title="The Sun" lines={SUN_FACTS} source={SOURCES.facts} /> : <Facts title="Asteroid belt" lines={BELT.facts} source={SOURCES.belt} />}
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </div>

      <section className="glass grid gap-3 rounded-3xl p-5">
        <h2 className="font-display text-h3 font-[700]">Visit a world</h2>
        <div className="flex flex-wrap gap-2">
          {BODIES.map((b) => (
            <button key={b.id} type="button" onClick={() => open(b.id)} aria-pressed={pick === b.id} className={cn("h-10 rounded-full px-4 text-small font-bold", pick === b.id ? "bg-ink text-white" : "bg-ink-soft text-ink")}>
              {b.name}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setModel(!model)} aria-expanded={model} className="inline-flex items-center gap-1.5 justify-self-start text-small font-bold text-ink">
          <Info className="size-4" aria-hidden /> How this is worked out
        </button>
        {model ? (
          <ul className="grid gap-1 text-small text-fg-2">
            <li>Each planet is placed for the date shown from NASA JPL&apos;s orbital elements, accurate to a fraction of a degree between 1800 and 2050.</li>
            <li>Distances are squeezed (by the square root) and planets are drawn far larger than life, or Mercury and Neptune would not fit on one screen and Earth would be smaller than a pixel. The numbers are the real ones.</li>
            <li>Orbits are drawn flat; real orbits are tilted by a few degrees. Asteroids are a representative sample, not a catalogue.</li>
          </ul>
        ) : null}
        <p className="text-caption text-fg-3">
          Sources:{" "}
          <a href={SOURCES.orbits.url} target="_blank" rel="noreferrer" className="font-bold text-ink underline">
            NASA JPL
          </a>{" "}
          and the{" "}
          <a href={SOURCES.facts.url} target="_blank" rel="noreferrer" className="font-bold text-ink underline">
            NASA Planetary Fact Sheet
          </a>
          . Learn more in the{" "}
          <Link href="/subjects/space" className="font-bold text-ink underline">
            Space course
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

function PlanetCard({ pl, now }: { pl: Planet; now: number }) {
  const pos = now ? position(pl, now) : null;
  const fromEarth = now && pl.id !== "earth" ? distanceAU(pl, EARTH, now) : null;
  const rows: [string, string][] = [
    ["Size", `${fmt(pl.radiusKm * 2)} km across`],
    ["A year", `${fmt(periodDays(pl))} Earth days`],
    ["A day", dayLength(pl.dayHours)],
    ["Tilt", `${fmt(pl.tilt, 1)}°`],
    ["Gravity", `${fmt(pl.gravity / 9.8, 2)} × Earth's`],
    ["Average temperature", `${fmt(pl.meanTempC)} °C`],
  ];
  if (pos) rows.unshift(["From the Sun", `${fmt(pos.r, 3)} AU (${fmt((pos.r * 149.6), 1)} million km)`]);
  if (fromEarth) rows.splice(1, 0, ["From Earth", `${fmt(fromEarth, 2)} AU · light takes ${fmt(lightMinutes(fromEarth), 1)} minutes`]);
  return (
    <>
      <p className="text-caption font-bold text-[#9cc2ff]">{pl.kind === "rocky" ? "Rocky planet" : pl.kind === "gas" ? "Gas giant" : "Ice giant"}</p>
      <h2 className="pr-10 font-display text-h2 font-[750] leading-tight">{pl.name}</h2>
      <dl className="mt-3 grid gap-1.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 rounded-xl bg-white/6 px-3 py-2 text-small">
            <dt className="text-white/70">{k}</dt>
            <dd className="text-right font-bold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-3 grid gap-2">
        {pl.facts.map((f) => (
          <li key={f} className="rounded-2xl bg-white/8 p-3 text-small leading-relaxed">
            {f}
          </li>
        ))}
      </ul>
      <a href={SOURCES.facts.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-small font-bold text-[#9cc2ff] underline">
        {SOURCES.facts.label} <ExternalLink className="size-3.5" aria-hidden />
      </a>
    </>
  );
}

function Facts({ title, lines, source }: { title: string; lines: string[]; source: { label: string; url: string } }) {
  return (
    <>
      <h2 className="pr-10 font-display text-h2 font-[750] leading-tight">{title}</h2>
      <ul className="mt-3 grid gap-2">
        {lines.map((f) => (
          <li key={f} className="rounded-2xl bg-white/8 p-3 text-small leading-relaxed">
            {f}
          </li>
        ))}
      </ul>
      <a href={source.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-small font-bold text-[#9cc2ff] underline">
        {source.label} <ExternalLink className="size-3.5" aria-hidden />
      </a>
    </>
  );
}

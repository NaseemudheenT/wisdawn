"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUp, ExternalLink, Flashlight, FlashlightOff, Gauge, Info, List, Pause, Play, X } from "lucide-react";
import { MAX_DEPTH, ORGANISMS, ZONES, lightPercent, pressureAtm, temperatureC, zoneAt, type Organism } from "@/data/ocean";
import { setQuality, useQuality, type Quality } from "@/lib/quality";
import { logActivity } from "@/lib/learner-store";
import { cn } from "@/lib/cn";
import { clearActivity, setActivity } from "@/lib/live-activity";
import type { DiveControl } from "./ocean-scene";

const OceanScene = dynamic(() => import("./ocean-scene"), { ssr: false, loading: () => <div className="absolute inset-0 grid place-items-center text-white/70">Loading the ocean…</div> });

const fmt = (n: number, d = 0) => n.toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: d });
const lightText = (p: number) => (p >= 0.1 ? `${fmt(p, p >= 10 ? 0 : 1)}%` : p >= 1e-6 ? "a faint glow" : "none (to our eyes)");

/** The ocean dive: a 3D world, depth controls, live readouts, and every animal as text too. */
export function OceanExplorer() {
  const q = useQuality();
  const ctl = useRef<DiveControl>({ target: 5, current: 5, yaw: 0, pitch: -0.08, lights: "auto", lit: false, reduced: false, paused: false });
  const [depth, setDepth] = useState(5);
  const [pick, setPick] = useState<Organism | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [auto, setAuto] = useState(false);
  const [lights, setLights] = useState<"auto" | "on" | "off">("auto");
  const [lit, setLit] = useState(false);
  const [text, setText] = useState(false);
  const [model, setModel] = useState(false);
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number; moved: boolean } | null>(null);
  const seen = useRef(new Set<string>());

  useEffect(() => {
    ctl.current.reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const i = window.setInterval(() => {
      setDepth(Math.round(ctl.current.current));
      setLit(ctl.current.lit);
    }, 120);
    const vis = () => (ctl.current.paused = document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.clearInterval(i);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  useEffect(() => {
    if (!auto) return;
    const i = window.setInterval(() => {
      const c = ctl.current;
      const speed = c.target < 200 ? 4 : c.target < 1000 ? 30 : 110;
      c.target = Math.min(MAX_DEPTH - 30, c.target + speed);
      if (c.target >= MAX_DEPTH - 30) setAuto(false);
    }, 100);
    return () => window.clearInterval(i);
  }, [auto]);
  useEffect(() => {
    ctl.current.lights = lights;
  }, [lights]);

  const go = (d: number) => {
    ctl.current.target = Math.max(0, Math.min(MAX_DEPTH - 30, d));
    setDepth(Math.round(ctl.current.target));
  };
  const step = (dir: 1 | -1) => {
    const d = ctl.current.target;
    go(d + dir * (d < 200 ? 20 : d < 1000 ? 100 : 400));
  };
  const open = (id: string) => {
    const o = ORGANISMS.find((x) => x.id === id);
    if (!o) return;
    setPick(o);
    setAuto(false);
    if (!seen.current.has(id)) {
      seen.current.add(id);
      if (seen.current.size === 6) logActivity({ key: "ocean-dive-6", title: "Ocean dive: met six deep-sea lives", xp: 15, seconds: 120 });
    }
  };
  const zone = zoneAt(depth);
  useEffect(() => {
    setActivity({ id: "ocean", icon: "🌊", title: "Ocean dive", detail: `${fmt(Math.round(depth / 10) * 10)} m · ${zone.name}`, href: "/explore/ocean", priority: 2 });
  }, [depth, zone.name]);
  useEffect(() => () => clearActivity("ocean"), []);
  const near = ORGANISMS.filter((o) => Math.abs(o.depth - depth) < Math.max(120, depth * 0.35));
  const lp = lightPercent(depth);

  return (
    <div className="grid gap-3">
      <div
        className={cn("relative h-[min(78dvh,760px)] min-h-[440px] overflow-hidden rounded-[28px] bg-[#04223f] shadow-2xl", hover ? "cursor-pointer" : "cursor-grab")}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button,a,input,[role=dialog]")) return;
          drag.current = { x: e.clientX, y: e.clientY, yaw: ctl.current.yaw, pitch: ctl.current.pitch, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 4) d.moved = true;
          ctl.current.yaw = d.yaw - (e.clientX - d.x) * 0.004;
          ctl.current.pitch = Math.max(-0.6, Math.min(0.6, d.pitch - (e.clientY - d.y) * 0.003));
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
        onWheel={(e) => go(ctl.current.target + e.deltaY * (ctl.current.target < 200 ? 0.15 : ctl.current.target < 1000 ? 0.8 : 3))}
        onKeyDown={(e) => {
          const v = e.key === "ArrowDown" || e.key === "PageDown" ? 1 : e.key === "ArrowUp" || e.key === "PageUp" ? -1 : 0;
          if (v) {
            e.preventDefault();
            step(v);
          }
          if (e.key === "ArrowLeft") ctl.current.yaw += 0.15;
          if (e.key === "ArrowRight") ctl.current.yaw -= 0.15;
        }}
        tabIndex={0}
        role="application"
        aria-label={`3D ocean dive. You are at ${fmt(depth)} metres, in the ${zone.name}. Up and down arrows change depth; left and right arrows look around. The list of animals is below.`}
      >
        {text || !q.capability?.webgl && q.capability ? null : <OceanScene ctl={ctl} quality={q.quality} onPick={(id) => !drag.current?.moved && open(id)} onHover={setHover} />}

        {/* readouts */}
        <div className="pointer-events-none absolute left-3 top-3 grid gap-2 text-white sm:left-4 sm:top-4">
          <div className="rounded-2xl bg-black/35 px-4 py-3 backdrop-blur-md">
            <p className="text-caption font-bold uppercase tracking-[0.14em] text-white/70">{zone.science}</p>
            <p className="font-display text-h3 font-[700] leading-tight">{zone.name}</p>
            <p className="font-display text-[34px] font-[800] leading-none tabular-nums">
              {fmt(depth)} <span className="text-lead font-[600]">m</span>
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-1.5 rounded-2xl bg-black/35 p-2 text-center backdrop-blur-md">
            {[
              ["Pressure", `${fmt(pressureAtm(depth), depth < 100 ? 1 : 0)} atm`],
              ["Sunlight", lightText(lp)],
              ["Water", `${fmt(temperatureC(depth), 1)} °C`],
            ].map(([k, v]) => (
              <div key={k} className="min-w-[78px] px-1">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-white/65">{k}</dt>
                <dd className="text-small font-bold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* depth rail */}
        <div className="absolute bottom-20 right-3 top-3 flex w-12 flex-col items-center gap-2 sm:right-4">
          <button type="button" aria-label="Rise" onClick={() => step(-1)} className="grid size-10 place-items-center rounded-full bg-black/35 text-white backdrop-blur-md">
            <ArrowUp className="size-5" aria-hidden />
          </button>
          <div className="relative w-1.5 flex-1 rounded-full bg-white/20">
            {ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => go(z.top + (z.id === "sunlight" ? 10 : 40))}
                title={`${z.name}, from ${fmt(z.top)} m`}
                aria-label={`Go to the ${z.name}`}
                className="absolute -left-[9px] size-6 -translate-y-1/2 rounded-full border-2 border-white/70 bg-black/40"
                style={{ top: `${(ZONES.indexOf(z) / ZONES.length) * 100}%` }}
              />
            ))}
            <span className="absolute -left-[5px] size-4 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]" style={{ top: `${railPos(depth) * 100}%` }} />
          </div>
          <button type="button" aria-label="Dive deeper" onClick={() => step(1)} className="grid size-10 place-items-center rounded-full bg-black/35 text-white backdrop-blur-md">
            <ArrowDown className="size-5" aria-hidden />
          </button>
        </div>

        {/* controls */}
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center gap-2 sm:inset-x-4 sm:bottom-4">
          <button type="button" onClick={() => setAuto(!auto)} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 font-bold text-[#04223f]">
            {auto ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />} {auto ? "Stop" : depth > 10000 ? "Bottom reached" : "Auto dive"}
          </button>
          <button
            type="button"
            onClick={() => setLights(lit ? "off" : "on")}
            aria-pressed={lit}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-black/40 px-4 font-bold text-white backdrop-blur-md"
          >
            {lit ? <Flashlight className="size-4" aria-hidden /> : <FlashlightOff className="size-4" aria-hidden />} {lit ? "Lights on" : "Lights off"}
          </button>
          <label className="inline-flex h-11 items-center gap-2 rounded-full bg-black/40 px-3 text-small font-bold text-white backdrop-blur-md">
            <Gauge className="size-4" aria-hidden />
            <span className="sr-only">Visual quality</span>
            <select value={q.auto ? "auto" : q.quality} onChange={(e) => setQuality(e.target.value === "auto" ? null : (e.target.value as Quality))} className="bg-transparent font-bold outline-none [&>option]:text-black">
              <option value="auto">Auto ({q.quality})</option>
              <option value="high">High</option>
              <option value="balanced">Balanced</option>
              <option value="efficient">Efficient</option>
            </select>
          </label>
          <button type="button" onClick={() => setText(!text)} aria-pressed={text} className="inline-flex h-11 items-center gap-2 rounded-full bg-black/40 px-4 font-bold text-white backdrop-blur-md">
            <List className="size-4" aria-hidden /> {text ? "Show 3D" : "Text version"}
          </button>
          {hover && !pick ? <span className="rounded-full bg-black/45 px-3 py-1.5 text-small font-bold text-white">Tap: {ORGANISMS.find((o) => o.id === hover)?.name}</span> : null}
        </div>

        {text || (q.capability && !q.capability.webgl) ? (
          <div className="absolute inset-0 overflow-y-auto bg-[#04223f] p-5 pt-44 text-white">
            {q.capability && !q.capability.webgl ? <p className="mb-3 rounded-xl bg-white/10 p-3 text-small font-semibold">This device can&apos;t show 3D, so here is the dive as text.</p> : null}
            <TextDive onOpen={open} />
          </div>
        ) : null}

        <AnimatePresence>
          {pick ? (
            <motion.aside
              key={pick.id}
              role="dialog"
              aria-modal="false"
              aria-label={pick.name}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute bottom-20 right-16 top-3 z-10 w-[min(380px,calc(100%-90px))] overflow-y-auto rounded-3xl bg-[#071a2c]/88 p-5 text-white shadow-2xl backdrop-blur-xl sm:right-20"
            >
              <button type="button" aria-label="Close" onClick={() => setPick(null)} className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/10" autoFocus>
                <X className="size-4" aria-hidden />
              </button>
              <p className="text-caption font-bold uppercase tracking-[0.14em] text-[#8fdcff]">{zoneAt(pick.depth).name}</p>
              <h2 className="pr-10 font-display text-h2 font-[750] leading-tight">{pick.name}</h2>
              <p className="text-small italic text-white/70">{pick.science}</p>
              <p className="mt-2 text-small font-semibold text-white/80">{pick.range}</p>
              <ul className="mt-3 grid gap-2">
                {pick.facts.map((f) => (
                  <li key={f} className="rounded-2xl bg-white/8 p-3 text-small leading-relaxed">
                    {f}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-small leading-relaxed">
                <b className="text-[#8fdcff]">Why it matters:</b> {pick.why}
              </p>
              <a href={pick.source.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-small font-bold text-[#8fdcff] underline">
                {pick.source.title} <ExternalLink className="size-3.5" aria-hidden />
              </a>
              <button type="button" onClick={() => (go(pick.depth), setPick(null))} className="mt-4 h-10 w-full rounded-full bg-white font-bold text-[#04223f]">
                Go to {fmt(pick.depth)} m
              </button>
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </div>

      <section className="glass grid gap-3 rounded-3xl p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-h3 font-[700]">Life near {fmt(depth)} m</h2>
          <span className="text-small font-semibold text-fg-3">{zone.summary}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(near.length ? near : ORGANISMS.filter((o) => zoneAt(o.depth).id === zone.id)).map((o) => (
            <button key={o.id} type="button" onClick={() => open(o.id)} className="h-10 rounded-full bg-ink-soft px-4 text-small font-bold text-ink">
              {o.name}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setModel(!model)} aria-expanded={model} className="inline-flex items-center gap-1.5 justify-self-start text-small font-bold text-ink">
          <Info className="size-4" aria-hidden /> How the readouts are worked out
        </button>
        {model ? (
          <ul className="grid gap-1 text-small text-fg-2">
            <li>Pressure: 1 atmosphere of air at the surface, plus about 1 atmosphere for every 10 m of seawater.</li>
            <li>Sunlight: clear open-ocean water that keeps 1% of the surface light at 100 m. Coastal water loses light much faster.</li>
            <li>Temperature: a typical tropical open-ocean profile. Real water varies with place and season.</li>
            <li>The 3D depths are squeezed so each zone takes a similar time to pass through; the numbers show real metres. Animals are drawn from descriptions and photos, not to exact scale.</li>
          </ul>
        ) : null}
        <p className="text-caption text-fg-3">
          Facts from NOAA Ocean Exploration, MBARI, the Smithsonian and the University of Western Australia (links on each animal). Learn more in the{" "}
          <Link href="/subjects/oceans" className="font-bold text-ink underline">
            Oceans subject
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

function railPos(d: number) {
  const z = ZONES.findIndex((x) => d < x.bottom);
  const i = z < 0 ? ZONES.length - 1 : z;
  const zz = ZONES[i];
  return (i + Math.min(1, (d - zz.top) / (zz.bottom - zz.top))) / ZONES.length;
}

function TextDive({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <div className="grid gap-4">
      {ZONES.map((z) => (
        <section key={z.id} className="grid gap-2">
          <h3 className="font-display text-h3 font-[700]">
            {z.name} <span className="text-small font-semibold text-white/70">({fmt(z.top)}–{fmt(z.bottom)} m)</span>
          </h3>
          <p className="text-small text-white/85">{z.summary}</p>
          <ul className="flex flex-wrap gap-2">
            {ORGANISMS.filter((o) => zoneAt(o.depth).id === z.id).map((o) => (
              <li key={o.id}>
                <button type="button" onClick={() => onOpen(o.id)} className="h-9 rounded-full bg-white/12 px-3 text-small font-bold">
                  {o.name}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ENVIRONMENTS, PLATE_WIDTHS, lookFor, plateSrc, type EnvId, type Environment, type Particles } from "@/lib/environments";
import { useLightPhase, type LightPhase } from "@/lib/light-phase";
import { useQuality } from "@/lib/quality";

/**
 * The environment engine's stage: draws one world behind the interface. It picks the plate for the current light
 * phase and cross-fades when the world or the light changes (no reload), lays a colour grade over it, holds still
 * (no drift, no pointer parallax: the background never moves under the text), and adds the world's own particles
 * (dust in sunbeams, rising bubbles, fireflies, falling leaves, twinkling stars) on a small canvas that pauses when
 * the page is hidden. Image sizes follow the screen, the quality level and data saver.
 */
export function EnvironmentStage({ id, className }: { id: EnvId; className?: string }) {
  const env = ENVIRONMENTS[id];
  const phase = useLightPhase();
  const look = lookFor(env, phase);
  const { quality, capability } = useQuality();
  const reduced = Boolean(capability?.reducedMotion);
  const lite = quality === "efficient" || Boolean(capability?.saveData);
  const stage = useRef<HTMLDivElement>(null);
  // The light depends on the learner's clock, so plates are chosen only in the browser (no wrong plate first).
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);


  return (
    <div ref={stage} className={`env-stage pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`} data-env={id} data-plate={look.plate} data-light={phase} style={{ backgroundColor: env.base }} aria-hidden>
      <div className="absolute inset-0">
        <div className="absolute inset-0">
          <AnimatePresence initial={false}>
            {hydrated ? (
            <motion.div key={`${id}-${look.plate}`} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0.01 : 1.4, ease: "easeInOut" }}>
              <Plate env={env} plate={look.plate} lite={lite} />
            </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
      <div
        className="absolute inset-0 transition-[opacity,background-color] duration-[1600ms]"
        style={{ backgroundColor: look.tint ?? "transparent", opacity: look.tint ? (look.tintOpacity ?? 0.2) : 0, mixBlendMode: look.blend ?? "soft-light" }}
      />
      {look.brightness && look.brightness < 1 ? <div className="absolute inset-0 bg-black transition-opacity duration-[1600ms]" style={{ opacity: 1 - look.brightness }} /> : null}
      {!reduced && env.particles !== "none" ? <ParticleLayer kind={env.particles} phase={phase} density={lite ? 0.4 : quality === "balanced" ? 0.7 : 1} /> : null}
      {!reduced && !lite ? <LiveLayer id={id} /> : null}
      <div className="env-scrim absolute inset-0" style={{ ["--scrim" as string]: String(env.scrim) }} />
    </div>
  );
}

const noopSubscribe = () => () => {};

function Plate({ env, plate, lite }: { env: Environment; plate: string; lite: boolean }) {
  const [failed, setFailed] = useState(false);
  const widths = lite ? PLATE_WIDTHS.filter((w) => w <= 1600) : PLATE_WIDTHS;
  const set = (ext: "avif" | "webp") => widths.map((w) => `${plateSrc(env.id, plate, w, ext)} ${w}w`).join(", ");
  if (failed) return null;
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes="104vw" />
      <source type="image/webp" srcSet={set("webp")} sizes="104vw" />
      <img
        src={plateSrc(env.id, plate, 1600, "webp")}
        alt=""
        decoding="async"
        draggable={false}
        onError={() => setFailed(true)}
        className="env-plate absolute inset-0 size-full select-none object-cover"
        style={{ ["--focus" as string]: env.focus, ["--focus-m" as string]: env.focusMobile }}
      />
    </picture>
  );
}

type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; t: number; s: number };

/** Small, slow particles for each world. Pauses when hidden; sized to the screen; no work at all with Reduce motion. */
function ParticleLayer({ kind, phase, density }: { kind: Particles; phase: LightPhase; density: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const dark = phase === "evening" || phase === "night";
  const mode: Particles = kind === "leaves" && dark ? "fireflies" : kind;
  useEffect(() => {
    const c = ref.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    let w = 0;
    let h = 0;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const size = () => {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const base = mode === "dust" ? 70 : mode === "bubbles" ? 46 : mode === "fireflies" ? 38 : mode === "leaves" ? 16 : 26;
    const n = Math.round(base * density * Math.min(1.4, (w * h) / (1440 * 900)));
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const make = (fresh = false): P => {
      if (mode === "bubbles") return { x: rnd(0, w), y: fresh ? h + rnd(0, 80) : rnd(0, h), vx: 0, vy: -rnd(18, 46), r: rnd(1.5, 5.5), a: rnd(0.25, 0.6), t: rnd(0, 6), s: rnd(0.6, 1.6) };
      if (mode === "leaves") return { x: rnd(0, w), y: fresh ? -20 : rnd(0, h), vx: rnd(-12, 12), vy: rnd(14, 30), r: rnd(4, 8), a: rnd(0.5, 0.85), t: rnd(0, 6), s: rnd(0.5, 1.4) };
      if (mode === "fireflies") return { x: rnd(0, w), y: rnd(h * 0.35, h), vx: rnd(-8, 8), vy: rnd(-6, 6), r: rnd(1.2, 2.4), a: 0, t: rnd(0, 6), s: rnd(0.4, 1.2) };
      if (mode === "sparkle") return { x: rnd(0, w), y: rnd(0, h * 0.6), vx: 0, vy: 0, r: rnd(0.6, 1.4), a: 0, t: rnd(0, 6), s: rnd(0.4, 1.4) };
      return { x: rnd(0, w), y: rnd(0, h), vx: rnd(-4, 4), vy: rnd(-3, 2), r: rnd(0.6, 1.8), a: rnd(0.15, 0.5), t: rnd(0, 6), s: rnd(0.3, 1) };
    };
    const ps = Array.from({ length: n }, () => make());
    let shoot: { x: number; y: number; l: number } | null = null;
    let raf = 0;
    let last = performance.now();
    let hidden = document.hidden;
    const vis = () => {
      hidden = document.hidden;
      last = performance.now();
      if (!hidden && !raf) raf = requestAnimationFrame(frame);
    };
    const frame = (now: number) => {
      raf = 0;
      if (hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        p.t += dt * p.s;
        if (mode === "dust") {
          p.x += (p.vx + Math.sin(p.t) * 3) * dt;
          p.y += (p.vy + Math.cos(p.t * 0.7) * 2) * dt;
          const al = p.a * (0.6 + 0.4 * Math.sin(p.t * 1.7));
          g.fillStyle = `rgba(255,246,225,${al})`;
          g.beginPath();
          g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          g.fill();
        } else if (mode === "bubbles") {
          p.x += Math.sin(p.t * 2) * 10 * dt;
          p.y += p.vy * dt;
          g.strokeStyle = `rgba(220,245,255,${p.a})`;
          g.lineWidth = 1;
          g.beginPath();
          g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          g.stroke();
          g.fillStyle = `rgba(255,255,255,${p.a * 0.8})`;
          g.beginPath();
          g.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.28, 0, Math.PI * 2);
          g.fill();
          if (p.y < -20) ps[i] = make(true);
        } else if (mode === "leaves") {
          p.x += (p.vx + Math.sin(p.t * 1.3) * 22) * dt;
          p.y += p.vy * dt;
          g.save();
          g.translate(p.x, p.y);
          g.rotate(Math.sin(p.t) * 1.2);
          g.scale(1, Math.abs(Math.cos(p.t * 1.6)) * 0.8 + 0.2);
          g.fillStyle = `rgba(${150 + Math.round(p.s * 40)},${120 + Math.round(p.s * 30)},40,${p.a})`;
          g.beginPath();
          g.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, Math.PI * 2);
          g.fill();
          g.restore();
          if (p.y > h + 20) ps[i] = make(true);
        } else if (mode === "fireflies") {
          p.x += (p.vx + Math.sin(p.t * 1.1) * 9) * dt;
          p.y += (p.vy + Math.cos(p.t * 0.9) * 7) * dt;
          const glow = Math.max(0, Math.sin(p.t * 1.6)) ** 3;
          const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 7);
          gr.addColorStop(0, `rgba(230,255,140,${0.9 * glow})`);
          gr.addColorStop(1, "rgba(230,255,140,0)");
          g.fillStyle = gr;
          g.fillRect(p.x - p.r * 7, p.y - p.r * 7, p.r * 14, p.r * 14);
        } else if (mode === "sparkle") {
          const tw = Math.max(0, Math.sin(p.t * 1.3)) ** 6;
          g.fillStyle = `rgba(235,242,255,${tw * 0.9})`;
          g.beginPath();
          g.arc(p.x, p.y, p.r * (1 + tw), 0, Math.PI * 2);
          g.fill();
        }
        if (p.x < -30) p.x = w + 20;
        if (p.x > w + 30) p.x = -20;
        if (mode !== "bubbles" && mode !== "leaves") {
          if (p.y < -30) p.y = h + 20;
          if (p.y > h + 30) p.y = -20;
        }
      }
      // a rare shooting star in space
      if (mode === "sparkle") {
        if (!shoot && Math.random() < dt * 0.06) shoot = { x: rnd(w * 0.1, w * 0.7), y: rnd(0, h * 0.3), l: 0 };
        if (shoot) {
          shoot.l += dt * 1.6;
          const len = 120;
          const sx = shoot.x + shoot.l * 520;
          const sy = shoot.y + shoot.l * 190;
          const gr = g.createLinearGradient(sx, sy, sx - len, sy - len * 0.36);
          gr.addColorStop(0, `rgba(255,255,255,${0.8 * (1 - shoot.l)})`);
          gr.addColorStop(1, "rgba(255,255,255,0)");
          g.strokeStyle = gr;
          g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(sx - len, sy - len * 0.36);
          g.stroke();
          if (shoot.l >= 1) shoot = null;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const ro = new ResizeObserver(size);
    ro.observe(c);
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [mode, density]);
  return <canvas ref={ref} className="absolute inset-0 size-full" />;
}

/**
 * The world, alive: in space a comet now and then streaks across the stars and a satellite drifts over the
 * planet; under the sea light shafts sway, caustics ripple over everything and a school of fish passes by.
 * CSS only (no per-frame script), off with Reduce motion and in the efficient quality mode.
 */
function LiveLayer({ id }: { id: EnvId }) {
  if (id === "space")
    return (
      <div className="live-space absolute inset-0">
        <span className="live-comet" />
        <span className="live-comet live-comet-2" />
        <span className="live-sat" />
      </div>
    );
  return (
    <div className="live-sea absolute inset-0">
      <span className="live-rays" />
      <span className="live-caustic" />
      <svg className="live-fish" viewBox="0 0 240 90" aria-hidden>
        {[
          [10, 40, 1],
          [42, 22, 0.8],
          [60, 52, 0.9],
          [92, 34, 0.7],
          [120, 58, 0.85],
          [140, 18, 0.65],
          [170, 44, 0.75],
          [200, 30, 0.6],
        ].map(([x, y, k], i) => (
          <path key={i} transform={`translate(${x} ${y}) scale(${k})`} d="M0 0 C6 -6 18 -6 24 0 C18 6 6 6 0 0 Z M24 0 L32 -6 L31 0 L32 6 Z" />
        ))}
      </svg>
    </div>
  );
}


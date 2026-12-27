"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Volume2 } from "lucide-react";
import { pickWisVoice, speak } from "@/lib/speech";
import { CT, makeCosmos, PLANETS } from "./cosmos";
import { GlassLogo } from "@/components/brand/glass-logo";

/**
 * Wisdawn's opening film, about 20 seconds, on black:
 * a supermassive black hole, the planets racing past from Mercury to Pluto, a dive into Earth, the big bang, an
 * electric orb in smoke and dust that collapses in a flash, and the Wisdawn W forming from its parts. The name rises
 * and, with a swell, the Start button. Pressing Start transforms everything: a glass tile forms behind the W, the logo
 * settles a little smaller, and night turns to day like a time-lapse into the living sky behind every page.
 * Drawn live (three.js and canvas) at the screen's own resolution, up to 4K; no video download. An original score
 * and the sound effects are made in the browser (no recordings, nothing copyrighted) and kept in sync with the picture; browsers only allow it after a tap, so the film opens on "Tap to begin"
 * (it starts silently by itself after a few seconds, and a tap anywhere still brings the sound in). Always the whole
 * film, no skipping; reduced-motion visitors see the last frame.
 */
const SEEN = "wisdawn-grand-intro";
/** The wall clock, read only from events and animation frames (never while rendering). */
const wall = () => performance.now();
/** The film's clock (ms). The orb scene below uses its own times, shifted by ORB_SHIFT. */
const ORB_SHIFT = 11400;
const F = { logo: 16900, name: 17900, swell: 19000, start: 19300, end: 20200 };
/** Orb scene times (its clock = film clock - ORB_SHIFT); `lift` and `end` are when the film ends. */
const T = { orb: 1200, implode: 4600, flash: 5400, logo: 5500, lift: F.end - ORB_SHIFT, end: F.end - ORB_SHIFT };
const W = "M144 182 L202 336 L256 230 L310 336 L368 182";
const STROKES = ["M144 182 L202 336", "M202 336 L256 230", "M256 230 L310 336", "M310 336 L368 182"];

export function GrandIntro({ name, start }: { name: string; start: ReactNode }) {
  const cosmosCanvas = useRef<HTMLCanvasElement>(null);
  const orbCanvas = useRef<HTMLCanvasElement>(null);
  const logoBox = useRef<HTMLDivElement>(null);
  const clock = useRef({ origin: 0, offset: 0, running: false });
  const audio = useRef<ReturnType<typeof cinematicAudio> | null>(null);
  const startTarget = useRef<HTMLElement | null>(null);
  const allowed = useRef(false);
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const [sound, setSound] = useState(false);
  const [planet, setPlanet] = useState<string | null>(null);
  const [bang, setBang] = useState(0);
  const [transform, setTransform] = useState(false);
  const done = t >= F.end;

  const now = () => (clock.current.running ? clock.current.offset + (wall() - clock.current.origin) : clock.current.offset);

  const begin = (withSound: boolean) => {
    if (clock.current.running) return;
    clock.current = { origin: wall(), offset: clock.current.offset, running: true };
    setRunning(true);
    if (withSound) enableSound();
  };

  const enableSound = () => {
    if (audio.current || transform) return;
    setSound(true);
    try {
      const a = cinematicAudio();
      audio.current = a;
      const at = now();
      a.play(at);
      if (at < F.name) window.setTimeout(() => speak("Welcome to Wisdawn.", { accent: "en-GB", voiceName: pickWisVoice("en-GB")?.name, rate: 0.92, pitch: 1, label: "Wisdawn", quiet: true }), Math.max(0, F.name + 200 - at));
    } catch {}
  };

  // One clock drives every layer, so picture, logo and sound stay in step.
  useEffect(() => {
    let raf = 0;
    let alive = true;
    let reduce = false;
    try {
      reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) clock.current.offset = F.end;
      localStorage.setItem(SEEN, "1");
    } catch {}
    const orb = orbCanvas.current && !reduce ? makeScene(orbCanvas.current, () => logoBox.current?.getBoundingClientRect() ?? null) : null;
    let cosmos: Awaited<ReturnType<typeof makeCosmos>> | null = null;
    if (cosmosCanvas.current && !reduce && clock.current.offset < CT.gone)
      void makeCosmos(cosmosCanvas.current)
        .then((c) => (alive ? (cosmos = c) : c.dispose()))
        .catch(() => null);
    // Without a tap the film starts silently after a moment.
    const auto = window.setTimeout(() => begin(false), reduce ? 0 : 3200);
    let last = -1;
    let lastPlanet: string | null = null;
    const tick = () => {
      const time = now();
      if (time < CT.gone) cosmos?.draw(time);
      if (time > ORB_SHIFT && time < F.end + 2500) orb?.draw(time - ORB_SHIFT);
      const p = cosmos?.current(time) ?? null;
      if (p !== lastPlanet) {
        lastPlanet = p;
        setPlanet(p);
      }
      const step = Math.min(F.end, Math.floor(time / 100) * 100);
      if (step !== last) {
        last = step;
        setT(step);
        setBang(time >= CT.bang && time < CT.bang + 1200 ? 1 - (time - CT.bang) / 1200 : 0);
      }
      if (time < F.end + 3000 || !clock.current.running) raf = requestAnimationFrame(tick);
      else {
        cosmos?.dispose();
        orb?.dispose();
      }
    };
    raf = requestAnimationFrame(tick);
    const onResize = () => {
      orb?.resize();
      cosmos?.resize();
    };
    window.addEventListener("resize", onResize);
    return () => {
      alive = false;
      window.clearTimeout(auto);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      cosmos?.dispose();
      orb?.dispose();
      audio.current?.stop();
    };
    // begin() only reads refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  // Start: first the transformation, then on into Wisdawn.
  const onStartCapture = (e: React.MouseEvent) => {
    if (allowed.current) return;
    const target = (e.target as HTMLElement).closest("a,button") as HTMLElement | null;
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    startTarget.current = target;
    setTransform(true);
    audio.current?.transform();
    if (!audio.current) {
      try {
        cinematicAudio().transform();
      } catch {}
    }
    window.setTimeout(() => {
      allowed.current = true;
      startTarget.current?.click();
    }, 3600);
  };

  const stage = !running && !done;
  const black = transform ? 0 : 1;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden" onPointerDown={() => (stage ? begin(true) : enableSound())}>
      <div className="pointer-events-none fixed inset-0 z-[60] bg-black transition-opacity duration-[2400ms] ease-in-out" style={{ opacity: black }} aria-hidden />
      {/* Night to day, like a time-lapse, when Start is pressed. */}
      {transform ? (
        <motion.div
          className="pointer-events-none fixed inset-0 z-[60]"
          initial={{ opacity: 1, background: "linear-gradient(180deg,#05030f,#140a35)" }}
          animate={{ opacity: [1, 1, 1, 0], background: ["linear-gradient(180deg,#05030f,#140a35)", "linear-gradient(180deg,#1b1650,#5a3fb0)", "linear-gradient(180deg,#3d6fd8,#ffb347)", "linear-gradient(180deg,#8fd0ff,#e8f6ff)"] }}
          transition={{ duration: 2.4, times: [0, 0.35, 0.7, 1], ease: "easeInOut" }}
          aria-hidden
        />
      ) : null}
      <canvas ref={cosmosCanvas} className="pointer-events-none fixed inset-0 z-[61] size-full transition-opacity duration-700" style={{ opacity: t < CT.gone ? 1 : 0 }} aria-hidden />
      <canvas ref={orbCanvas} className="pointer-events-none fixed inset-0 z-[61] size-full transition-opacity duration-1000" style={{ opacity: transform ? 0 : 1 }} aria-hidden />
      <div className="pointer-events-none fixed inset-0 z-[62] bg-white" style={{ opacity: bang }} aria-hidden />

      {planet ? (
        <motion.p key={planet} className="pointer-events-none fixed bottom-[14vh] left-1/2 z-[63] -translate-x-1/2 font-display text-[clamp(14px,2vw,20px)] font-[600] uppercase tracking-[0.5em] text-white/80" initial={{ opacity: 0, y: 8, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.35 }}>
          {planet}
        </motion.p>
      ) : null}

      <main id="main" className="relative z-[63] mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 pb-4 pt-12 text-center">
        <motion.div ref={logoBox} className="relative size-[min(62vw,250px,34dvh)]" animate={transform ? { scale: 0.84, y: -6 } : { scale: 1, y: 0 }} transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }}>
          {/* On Start, Wisdawn's liquid-glass animation forms the light, see-through tile round the W. */}
          {transform ? (
            <motion.div className="absolute inset-[-18%]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
              <GlassLogo tile={180} speed={1.25} className="size-full" />
            </motion.div>
          ) : null}
          {t >= F.logo ? (
            <motion.div className="absolute inset-0" animate={{ opacity: transform ? 0 : 1 }} transition={{ duration: 0.6, delay: transform ? 0.4 : 0 }}>
              <AssemblingLogo instant={t >= F.end && !sound && !running} alive={done} />
            </motion.div>
          ) : null}
        </motion.div>

        <h1 className="mt-6 font-brand text-[clamp(3rem,min(11vw,9dvh),6.6rem)] font-[700] leading-none tracking-[-0.025em]">
          <span className="sr-only">{name}</span>
          <span aria-hidden className="inline-flex">
            {name.split("").map((ch, i) => (
              <motion.span
                key={i}
                className="inline-block bg-clip-text text-transparent"
                style={{ backgroundImage: transform ? "linear-gradient(180deg,#1b2a8f,#121a5c)" : "linear-gradient(180deg,#ffffff,#bfe3ff)", transition: "background-image 1.6s" }}
                initial={false}
                animate={t >= F.name ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: 26, filter: "blur(10px)" }}
                transition={{ duration: 0.7, delay: t >= F.end ? 0 : i * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {ch}
              </motion.span>
            ))}
          </span>
        </h1>
        <motion.p className={transform ? "mt-3 text-lead font-semibold text-fg-2" : "mt-3 text-lead font-semibold text-white/70"} initial={false} animate={{ opacity: t >= F.swell ? 1 : 0 }} transition={{ duration: 0.9 }}>
          Learn anything. Live it.
        </motion.p>
        <motion.div className="mt-9 w-full max-w-xs" onClickCapture={onStartCapture} initial={false} animate={t >= F.start ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 22, scale: 0.96 }} transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }} style={{ pointerEvents: t >= F.start ? "auto" : "none" }}>
          {start}
        </motion.div>
      </main>

      {stage ? (
        <button type="button" onClick={() => begin(true)} className="fixed inset-0 z-[64] grid place-items-center">
          <span className="grid justify-items-center gap-3 text-white">
            <span className="font-display text-[clamp(18px,2.6vw,26px)] font-[600] tracking-[0.35em] text-white/90">TAP TO BEGIN</span>
            <span className="inline-flex items-center gap-2 text-small font-semibold text-white/55">
              <Volume2 className="size-4" aria-hidden /> Best with sound on
            </span>
          </span>
        </button>
      ) : null}

      {/* Room for the city and the river, which live in the sky behind every page */}
      <div className="pointer-events-none h-[clamp(110px,20vh,300px)]" aria-hidden />
    </div>
  );
}

/** The logo builds itself: the tile opens out of the light, the depth fills in, and each stroke flies home. */
function AssemblingLogo({ instant, alive }: { instant: boolean; alive: boolean }) {
  const from = [
    { x: -220, y: -160, rotate: -40 },
    { x: -60, y: 240, rotate: 30 },
    { x: 80, y: -260, rotate: -25 },
    { x: 240, y: 140, rotate: 45 },
  ];
  const ease = [0.16, 1, 0.3, 1] as const;
  const d = (s: number) => (instant ? 0 : s);
  const st = { fill: "none", strokeWidth: 60, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 512 512" className="size-full overflow-visible" role="img" aria-label="Wisdawn">
      <defs>
        <linearGradient id="gi-bg" x1="0" y1="16" x2="0" y2="496" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#eef8ff" />
          <stop offset="0.55" stopColor="#c4e4ff" />
          <stop offset="1" stopColor="#93c9f6" />
        </linearGradient>
        <linearGradient id="gi-lite" x1="0" y1="150" x2="0" y2="372" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#8fd3ff" />
          <stop offset="0.45" stopColor="#4f97ff" />
          <stop offset="1" stopColor="#3a5cf0" />
        </linearGradient>
        <linearGradient id="gi-deep" x1="0" y1="200" x2="0" y2="372" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3f7ff7" />
          <stop offset="0.6" stopColor="#3349d8" />
          <stop offset="1" stopColor="#3a2bc0" />
        </linearGradient>
        <linearGradient id="gi-shine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="gi-w">
          <path d={W} {...st} stroke="#000" />
        </clipPath>
      </defs>
      {/* the glow the logo is born in */}
      <motion.circle cx="256" cy="256" r="260" fill="#8fd3ff" initial={{ opacity: instant ? 0 : 0.5 }} animate={{ opacity: 0 }} transition={{ duration: 1.6, ease: "easeOut" }} style={{ filter: "blur(40px)" }} />

      <motion.g animate={alive ? { y: [0, -6, 0] } : { y: 0 }} transition={alive ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}>
        <motion.g initial={{ opacity: instant ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: d(0.9) }}>
          <ellipse cx="256" cy="388" rx="128" ry="16" fill="#2a4fa8" opacity="0.3" style={{ filter: "blur(10px)" }} />
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={W} {...st} stroke={i < 5 ? "#2f49c9" : i < 10 ? "#24399f" : "#1a2a78"} transform={`translate(0 ${(14 - i) * 1.6 - 12})`} />
          ))}
        </motion.g>
        <g transform="translate(0 -12)">
          {[1, 3, 0, 2].map((k, n) => (
            <motion.g
              key={k}
              initial={instant ? false : { x: from[k].x, y: from[k].y, rotate: from[k].rotate, opacity: 0, filter: "blur(8px)" }}
              animate={{ x: 0, y: 0, rotate: 0, opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.1, delay: d(0.35 + n * 0.12), ease }}
              style={{ transformOrigin: "256px 256px" }}
            >
              <path d={STROKES[k]} {...st} stroke={k % 2 ? "url(#gi-deep)" : "url(#gi-lite)"} />
            </motion.g>
          ))}
          <motion.rect x="-140" y="140" width="80" height="240" fill="url(#gi-shine)" clipPath="url(#gi-w)" initial={{ x: instant ? 700 : -140 }} animate={{ x: 700 }} transition={{ duration: 1.3, delay: d(1.7), ease: "easeInOut" }} style={{ transform: "skewX(-18deg)" }} />
        </g>
      </motion.g>
    </svg>
  );
}

type Sprite = HTMLCanvasElement;
function glowSprite(rgb: string, size = 128): Sprite {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  r.addColorStop(0, `rgba(${rgb},1)`);
  r.addColorStop(0.25, `rgba(${rgb},0.45)`);
  r.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = r;
  g.fillRect(0, 0, size, size);
  return c;
}
function smokeSprite(seed: number, size = 256): Sprite {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 14; i++) {
    const x = size * (0.25 + rnd() * 0.5);
    const y = size * (0.25 + rnd() * 0.5);
    const r = size * (0.12 + rnd() * 0.25);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${90 + rnd() * 40},${140 + rnd() * 50},255,0.16)`);
    gr.addColorStop(1, "rgba(60,110,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, size, size);
  }
  return c;
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const easeIn = (n: number) => n * n * n;
const easeOut = (n: number) => 1 - (1 - n) ** 3;

/** The canvas scene: smoke, dust, the electric orb, the implosion, the flash and the shockwave. */
function makeScene(c: HTMLCanvasElement, anchor: () => DOMRect | null) {
  const ctx = c.getContext("2d")!;
  let w = 0;
  let h = 0;
  let dpr = 1;
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = c.clientWidth;
    h = c.clientHeight;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  };
  resize();
  const white = glowSprite("255,255,255");
  const cyan = glowSprite("120,220,255");
  const blue = glowSprite("70,120,255");
  const smoke = [1, 2, 3, 4, 5, 6].map((i) => ({ img: smokeSprite(i * 7919), x: Math.cos(i * 1.7) * 0.28, y: Math.sin(i * 2.3) * 0.18, r: 0.5 + (i % 3) * 0.18, spin: (i % 2 ? 1 : -1) * 0.00004 * (1 + i * 0.2), drift: 0.000006 * (i % 3 ? 1 : -1) }));
  let seed = 42;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const dust = Array.from({ length: 170 }, () => ({ x: rnd(), y: rnd(), z: 0.3 + rnd() * 0.7, vx: (rnd() - 0.5) * 0.000012, vy: -0.000006 - rnd() * 0.00001, tw: rnd() * 6.28 }));
  const rings = Array.from({ length: 5 }, (_, k) => ({ tilt: 0.35 + k * 0.52, yaw: k * 1.25, speed: (k % 2 ? -1 : 1) * (0.0009 + k * 0.00018), phase: k * 1.3 }));
  const sparks = Array.from({ length: 60 }, () => ({ a: rnd() * 6.28, b: rnd() * 6.28, v: 0.4 + rnd() * 0.8, life: rnd() }));

  const point = (ring: (typeof rings)[number], ang: number, R: number) => {
    // A circle of radius R, tilted and turned in 3D, seen from the front.
    const x0 = Math.cos(ang) * R;
    const y0 = Math.sin(ang) * R;
    const y1 = y0 * Math.cos(ring.tilt);
    const z1 = y0 * Math.sin(ring.tilt);
    const x2 = x0 * Math.cos(ring.yaw) - y1 * Math.sin(ring.yaw);
    const y2 = x0 * Math.sin(ring.yaw) + y1 * Math.cos(ring.yaw);
    return { x: x2, y: y2, z: z1 / R };
  };

  const draw = (t: number) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    const box = anchor();
    const cx = box ? box.left + box.width / 2 : w / 2;
    const cy = box ? box.top + box.height / 2 : h * 0.42;
    const S = Math.min(w, h);
    const lift = t > T.lift ? clamp01((t - T.lift) / 1600) : 0;

    // Smoke: slow blue clouds, thickest while the orb burns.
    const smokeA = clamp01(t / 1800) * (1 - 0.6 * clamp01((t - T.flash) / 2500)) * (1 - lift);
    for (const s of smoke) {
      ctx.save();
      ctx.globalAlpha = smokeA * 0.9;
      ctx.translate(cx + (s.x + s.drift * t) * S, cy + s.y * S);
      ctx.rotate(t * s.spin);
      const R = S * s.r * (1 + 0.15 * Math.sin(t * 0.0004 + s.r));
      ctx.drawImage(s.img, -R, -R, R * 2, R * 2);
      ctx.restore();
    }

    ctx.globalCompositeOperation = "lighter";
    // Dust: fine motes drifting upward and twinkling, caught in the light.
    const dustA = clamp01(t / 1500) * (1 - lift * 0.7);
    for (const p of dust) {
      const x = (((p.x + p.vx * t) % 1) + 1) % 1;
      const y = (((p.y + p.vy * t) % 1) + 1) % 1;
      const a = dustA * p.z * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.0012 + p.tw)));
      const r = 1.2 + p.z * 2.6;
      ctx.globalAlpha = a * 0.8;
      ctx.drawImage(p.z > 0.8 ? cyan : white, x * w - r * 2, y * h - r * 2, r * 4, r * 4);
    }

    // The orb.
    if (t > T.orb && t < T.flash + 200) {
      const grow = easeOut(clamp01((t - T.orb) / 1600));
      const imp = easeIn(clamp01((t - T.implode) / (T.flash - T.implode)));
      const R = S * 0.2 * grow * (1 - imp * 0.94);
      const bright = grow * (1 + imp * 2.2);
      // Core: a white-hot point with a wide blue bloom that breathes.
      const pulse = 1 + 0.08 * Math.sin(t * 0.012);
      ctx.globalAlpha = clamp01(0.55 * bright);
      const B = S * (0.34 + imp * 0.3) * grow * pulse;
      ctx.drawImage(blue, cx - B, cy - B, B * 2, B * 2);
      ctx.globalAlpha = clamp01(0.9 * bright);
      const C = S * (0.09 + imp * 0.1) * grow * pulse;
      ctx.drawImage(cyan, cx - C * 1.6, cy - C * 1.6, C * 3.2, C * 3.2);
      ctx.drawImage(white, cx - C, cy - C, C * 2, C * 2);
      // Star flare: two thin streaks through the core.
      ctx.globalAlpha = clamp01(0.5 * bright);
      ctx.drawImage(white, cx - S * 0.32 * grow, cy - 1.5, S * 0.64 * grow, 3);
      ctx.drawImage(white, cx - 1.2, cy - S * 0.16 * grow, 2.4, S * 0.32 * grow);
      // Rings of light, each tilted differently, with a comet racing round.
      for (const ring of rings) {
        const spin = ring.phase + t * ring.speed * (1 + imp * 4);
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const p = point(ring, (i / 72) * Math.PI * 2, R);
          if (i) ctx.lineTo(cx + p.x, cy + p.y);
          else ctx.moveTo(cx + p.x, cy + p.y);
        }
        ctx.strokeStyle = "rgba(110,180,255,1)";
        ctx.globalAlpha = clamp01(0.1 * bright);
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.strokeStyle = "rgba(225,245,255,1)";
        ctx.globalAlpha = clamp01(0.55 * bright);
        ctx.lineWidth = 1.4;
        ctx.stroke();
        for (let k = 0; k < 26; k++) {
          const p = point(ring, spin - k * 0.045, R);
          const front = 0.55 + 0.45 * p.z;
          const a = (1 - k / 26) * bright * front;
          const r = (k === 0 ? 9 : 6 - k * 0.18) * (S / 900) * 2.2;
          ctx.globalAlpha = clamp01(a);
          ctx.drawImage(k === 0 ? white : cyan, cx + p.x - r, cy + p.y - r, r * 2, r * 2);
        }
      }
      // Sparks thrown off the orb.
      for (const sp of sparks) {
        const life = (sp.life + t * 0.0006 * sp.v) % 1;
        const d = R * (0.9 + life * 1.1);
        const x = cx + Math.cos(sp.a + t * 0.0003) * d * Math.cos(sp.b);
        const y = cy + Math.sin(sp.a + t * 0.0003) * d;
        ctx.globalAlpha = clamp01((1 - life) * 0.8 * grow * (1 - imp));
        ctx.drawImage(white, x - 2, y - 2, 4, 4);
      }
    }

    // Flash and shockwave at the moment the logo is born.
    if (t >= T.flash && t < T.flash + 2200) {
      const f = (t - T.flash) / 2200;
      ctx.globalAlpha = clamp01(1 - f * 3.2) * 0.9;
      const F = Math.max(w, h) * (0.6 + f);
      ctx.drawImage(white, cx - F, cy - F, F * 2, F * 2);
      const r = easeOut(f) * Math.max(w, h) * 0.75;
      ctx.globalAlpha = clamp01(1 - f) * 0.7;
      ctx.strokeStyle = "rgba(180,225,255,1)";
      ctx.lineWidth = 2 + 10 * (1 - f);
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.92, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Embers flung outward with the wave.
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2 + i;
        const d = r * (0.5 + ((i * 37) % 50) / 100);
        ctx.globalAlpha = clamp01(1 - f * 1.4) * 0.9;
        ctx.drawImage(cyan, cx + Math.cos(a) * d - 3, cy + Math.sin(a) * d - 3, 6, 6);
      }
    }
    ctx.globalAlpha = 1;
  };
  return { draw, resize, dispose: () => ctx.clearRect(0, 0, c.width, c.height) };
}

/**
 * Cinematic sound made in the browser (no music, no downloads): a deep drone, electric crackles while the orb burns,
 * a rising sweep, the impact with a long hall echo, and a bright shimmer as the logo forms.
 */
function cinematicAudio() {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0.85;
  master.connect(ctx.destination);
  const hall = ctx.createConvolver();
  const len = ctx.sampleRate * 3.5;
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
  }
  hall.buffer = ir;
  const wet = ctx.createGain();
  wet.gain.value = 0.4;
  hall.connect(wet).connect(master);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const out = (node: AudioNode, reverb = 0.6) => {
    node.connect(master);
    if (reverb) {
      const g = ctx.createGain();
      g.gain.value = reverb;
      node.connect(g).connect(hall);
    }
  };
  const nodes: AudioScheduledSourceNode[] = [];
  const at = (ms: number, now: number) => ctx.currentTime + Math.max(0, (ms - now) / 1000);

  const drone = (start: number, end: number) => {
    for (const f of [41.2, 41.6, 82.4]) {
      const o = ctx.createOscillator();
      o.type = f > 60 ? "triangle" : "sine";
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(f > 60 ? 0.05 : 0.16, start + 3);
      g.gain.linearRampToValueAtTime(0, end);
      o.connect(g);
      out(g, 0.3);
      o.start(start);
      o.stop(end + 0.1);
      nodes.push(o);
    }
  };
  const crackle = (when: number) => {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2500 + Math.random() * 4000;
    bp.Q.value = 6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.12, when + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06 + Math.random() * 0.08);
    s.connect(bp).connect(g);
    out(g, 0.5);
    s.start(when, Math.random());
    s.stop(when + 0.2);
    nodes.push(s);
  };
  const riser = (start: number, end: number) => {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 3;
    bp.frequency.setValueAtTime(250, start);
    bp.frequency.exponentialRampToValueAtTime(5000, end);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.25, end);
    g.gain.linearRampToValueAtTime(0, end + 0.05);
    s.connect(bp).connect(g);
    out(g, 0.4);
    s.start(start);
    s.stop(end + 0.1);
    nodes.push(s);
  };
  const impact = (when: number) => {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(95, when);
    o.frequency.exponentialRampToValueAtTime(32, when + 1.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.7, when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 2.2);
    o.connect(g);
    out(g, 0.9);
    o.start(when);
    o.stop(when + 2.3);
    const s = ctx.createBufferSource();
    s.buffer = noise;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(6000, when);
    lp.frequency.exponentialRampToValueAtTime(200, when + 1.2);
    const n = ctx.createGain();
    n.gain.setValueAtTime(0.5, when);
    n.gain.exponentialRampToValueAtTime(0.0001, when + 1.4);
    s.connect(lp).connect(n);
    out(n, 1);
    s.start(when);
    s.stop(when + 1.5);
    nodes.push(o, s);
  };
  const shimmer = (when: number) => {
    [1318.5, 1760, 2637, 3520].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.05, when + i * 0.06 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, when + i * 0.06 + 2.4);
      o.connect(g);
      out(g, 1);
      o.start(when + i * 0.06);
      o.stop(when + i * 0.06 + 2.5);
      nodes.push(o);
    });
  };

  const whoosh = (when: number, pan: number, strength = 1) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(300, when);
    bp.frequency.exponentialRampToValueAtTime(2400, when + 0.32);
    bp.frequency.exponentialRampToValueAtTime(500, when + 0.75);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.22 * strength, when + 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.8);
    const pn = ctx.createStereoPanner();
    pn.pan.setValueAtTime(-pan, when);
    pn.pan.linearRampToValueAtTime(pan, when + 0.7);
    src.connect(bp).connect(g).connect(pn);
    out(pn, 0.3);
    src.start(when);
    src.stop(when + 0.9);
    nodes.push(src);
  };
  const swell = (when: number) => {
    // A wide rising tone (not music): detuned voices opening up through a filter, then settling.
    for (const f of [110, 110.6, 164.8, 220.4]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(200, when);
      lp.frequency.exponentialRampToValueAtTime(2600, when + 1.6);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.035, when + 1.4);
      g.gain.exponentialRampToValueAtTime(0.0001, when + 4.5);
      o.connect(lp).connect(g);
      out(g, 0.8);
      o.start(when);
      o.stop(when + 4.6);
      nodes.push(o);
    }
  };
  const rumble = (start: number, end: number) => {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 120;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.5, start + 2.5);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    src.connect(lp).connect(g);
    out(g, 0.5);
    src.start(start);
    src.stop(end + 0.1);
    nodes.push(src);
  };

  // An original score, played by the browser (no recordings): a choir-like pad, a pulse, low hits, a final swell.
  const note = (n: number) => 440 * 2 ** ((n - 69) / 12);
  const pad = (start: number, end: number, notes: number[], level = 0.03, bright = 1400) => {
    for (const n of notes) {
      for (const det of [-6, 6]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = note(n);
        o.detune.value = det;
        // Two vowel-like resonances give the pad a distant choir colour.
        const f1 = ctx.createBiquadFilter();
        f1.type = "bandpass";
        f1.frequency.value = 700;
        f1.Q.value = 1.2;
        const f2 = ctx.createBiquadFilter();
        f2.type = "lowpass";
        f2.frequency.value = bright;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(level, start + Math.min(1.4, (end - start) / 2));
        g.gain.setValueAtTime(level, Math.max(start + 0.1, end - 0.8));
        g.gain.linearRampToValueAtTime(0.0001, end + 0.6);
        o.connect(f2);
        f2.connect(g);
        o.connect(f1).connect(g);
        out(g, 0.9);
        o.start(start);
        o.stop(end + 0.7);
        nodes.push(o);
      }
    }
  };
  const pulse = (start: number, end: number, n: number) => {
    // Driving low eighth notes under the planets.
    for (let tt = start; tt < end; tt += 0.25) {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = note(n);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, tt);
      g.gain.exponentialRampToValueAtTime(0.14, tt + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.22);
      o.connect(g);
      out(g, 0.2);
      o.start(tt);
      o.stop(tt + 0.24);
      nodes.push(o);
    }
  };
  const boom = (when: number) => {
    // A deep cinematic hit (like a huge drum in a hall).
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(70, when);
    o.frequency.exponentialRampToValueAtTime(28, when + 1.8);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.9, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 3);
    o.connect(g);
    out(g, 1);
    o.start(when);
    o.stop(when + 3.1);
    nodes.push(o);
  };
  const score = (now: number) => {
    const S = (ms: number) => at(ms, now);
    const live = (ms: number) => ms > now - 300;
    // Black hole: C minor, low and dark.
    if (live(CT.planets)) pad(S(Math.max(now, 0)), S(CT.planets + 400), [36, 48, 51, 55], 0.022, 900);
    // The planets: the pulse drives on as the chords climb (A-flat, E-flat, B-flat).
    if (live(CT.dive)) {
      pulse(S(Math.max(now, CT.planets)), S(CT.dive), 36);
      if (live(CT.planets + 2400)) pad(S(Math.max(now, CT.planets)), S(CT.planets + 2400), [44, 56, 60, 63], 0.024, 1600);
      if (live(CT.planets + 4800)) pad(S(Math.max(now, CT.planets + 2400)), S(CT.planets + 4800), [39, 55, 58, 63], 0.026, 1900);
      pad(S(Math.max(now, CT.planets + 4800)), S(CT.dive), [46, 58, 62, 65], 0.028, 2200);
    }
    // The big bang: a hit, then the orb's tension (F minor over C).
    if (live(CT.bang)) boom(S(CT.bang));
    if (live(ORB_SHIFT + T.flash)) pad(S(Math.max(now, CT.bang + 600)), S(ORB_SHIFT + T.flash), [36, 53, 56, 60], 0.022, 1200);
    // The W forms: a hit and the resolution into E-flat major, rising as the Start button arrives.
    if (live(ORB_SHIFT + T.flash)) boom(S(ORB_SHIFT + T.flash));
    pad(S(Math.max(now, ORB_SHIFT + T.flash)), S(F.end + 2500), [39, 51, 55, 58, 63, 67], 0.03, 2600);
  };

  return {
    /** Schedules every sound from film time `now` (ms) on, in step with the picture. */
    play(now: number) {
      void ctx.resume();
      drone(ctx.currentTime, at(F.end + 1500, now));
      score(now);
      if (now < CT.planets) rumble(ctx.currentTime, at(CT.planets + 800, now));
      PLANETS.forEach((_, i) => {
        const pass = CT.planets + 600 + i * CT.gap;
        if (pass > now) whoosh(at(pass - 300, now), i % 2 ? 0.8 : -0.8, i === 4 || i === 5 ? 1.4 : 1);
      });
      if (now < CT.bang) riser(at(Math.max(now, CT.dive), now), at(CT.bang, now));
      if (now < CT.bang + 100) {
        impact(at(CT.bang, now));
        impact(at(CT.bang + 40, now));
      }
      for (let ms = Math.max(now, ORB_SHIFT + T.orb + 300); ms < ORB_SHIFT + T.flash; ms += 160 + Math.random() * 360) crackle(at(ms, now));
      if (now < ORB_SHIFT + T.flash - 100) riser(at(Math.max(now, ORB_SHIFT + T.implode - 300), now), at(ORB_SHIFT + T.flash, now));
      if (now < ORB_SHIFT + T.flash + 100) impact(at(ORB_SHIFT + T.flash, now));
      if (now < F.logo + 900) shimmer(at(F.logo + 600, now));
      if (now < F.swell + 200) swell(at(F.swell, now));
    },
    /** The Start transformation: a long airy sweep and a bright chime. */
    transform() {
      void ctx.resume();
      whoosh(ctx.currentTime, 0.2, 1.3);
      shimmer(ctx.currentTime + 0.5);
    },
    stop() {
      for (const n of nodes) {
        try {
          n.stop();
        } catch {}
      }
      window.setTimeout(() => void ctx.close().catch(() => undefined), 300);
    },
  };
}

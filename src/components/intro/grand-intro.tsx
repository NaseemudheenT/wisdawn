"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Volume2 } from "lucide-react";
import { pickWisVoice, speak } from "@/lib/speech";

/**
 * Wisdawn's opening: on black, dust drifts in blue smoke, an electric orb forms (a white-hot core inside spinning
 * rings of light with comets running round them), collapses with a flash and a shockwave, and the Wisdawn logo
 * assembles from its parts in the light. Then the name rises, the black falls away to the living sky behind every
 * page, and the Start button appears. Drawn live on a canvas at the screen's own resolution (up to 4K), so it is
 * sharp everywhere and needs no video download. Sound (a deep drone, electric crackles, a riser, the impact, a
 * shimmer and a "Welcome to Wisdawn" voice) plays once the visitor taps, as browsers only allow sound after a tap.
 * Skippable; shorter on later visits; reduced-motion visitors see the final screen straight away.
 */
const SEEN = "wisdawn-grand-intro";
const T = { orb: 1200, implode: 4600, flash: 5400, logo: 5500, name: 7000, voice: 7300, lift: 8200, start: 8600, end: 9800 };
const W = "M144 182 L202 336 L256 230 L310 336 L368 182";
const STROKES = ["M144 182 L202 336", "M202 336 L256 230", "M256 230 L310 336", "M310 336 L368 182"];

export function GrandIntro({ name, start }: { name: string; start: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // The orb burns exactly where the logo will form.
  const logoBox = useRef<HTMLDivElement>(null);
  const clock = useRef({ origin: 0, offset: 0 });
  const audio = useRef<ReturnType<typeof cinematicAudio> | null>(null);
  const [t, setT] = useState(0);
  const [sound, setSound] = useState(false);
  const done = t >= T.end;

  // The timeline: one clock drives the canvas and the logo, so everything stays in step.
  useEffect(() => {
    let raf = 0;
    let offset = 0;
    try {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) offset = T.end;
      else if (localStorage.getItem(SEEN)) offset = 3800;
      localStorage.setItem(SEEN, "1");
    } catch {}
    clock.current = { origin: performance.now(), offset };
    const c = canvas.current;
    const scene = c && offset < T.end ? makeScene(c, () => logoBox.current?.getBoundingClientRect() ?? null) : null;
    let last = -1;
    const tick = (now: number) => {
      const time = clock.current.offset + (now - clock.current.origin);
      scene?.draw(time);
      // React only needs to hear about the moments when something appears.
      const step = Math.min(T.end, Math.floor(time / 100) * 100);
      if (step !== last) {
        last = step;
        setT(step);
      }
      if (time < T.end + 4000) raf = requestAnimationFrame(tick);
      else scene?.dispose();
    };
    raf = requestAnimationFrame(tick);
    const onResize = () => scene?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      scene?.dispose();
      audio.current?.stop();
    };
  }, []);

  const now = () => clock.current.offset + (performance.now() - clock.current.origin);
  const enableSound = () => {
    if (sound || done) return;
    setSound(true);
    try {
      const a = cinematicAudio();
      audio.current = a;
      a.play(now());
      const wait = T.voice - now();
      window.setTimeout(() => speak("Welcome to Wisdawn.", { accent: "en-GB", voiceName: pickWisVoice("en-GB")?.name, rate: 0.95, pitch: 1, label: "Wisdawn" }), Math.max(0, wait));
    } catch {}
  };
  const skip = () => {
    clock.current = { origin: performance.now(), offset: T.end };
    audio.current?.stop();
    setT(T.end);
  };

  const black = t < T.lift ? 1 : Math.max(0, 1 - (t - T.lift) / 1600);
  const logoOn = t >= T.logo;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden" onPointerDown={enableSound}>
      {/* The black stage, falling away to the living sky behind every page once the logo has formed. */}
      <div className="pointer-events-none fixed inset-0 z-[60] bg-black" style={{ opacity: black }} aria-hidden />
      <canvas ref={canvas} className="pointer-events-none fixed inset-0 z-[61] size-full" style={{ opacity: t < T.lift ? 1 : Math.max(0.25, black) }} aria-hidden />

      <main id="main" className="relative z-[62] mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 pb-4 pt-12 text-center">
        <div ref={logoBox} className="relative size-[min(62vw,250px,34dvh)]">{logoOn ? <AssemblingLogo instant={t >= T.end && !sound && black === 0} /> : null}</div>

        <h1 className="mt-6 font-brand text-[clamp(3rem,min(11vw,9dvh),6.6rem)] font-[700] leading-none tracking-[-0.025em]">
          <span className="sr-only">{name}</span>
          <span aria-hidden className="inline-flex">
            {name.split("").map((ch, i) => (
              <motion.span
                key={i}
                className="inline-block bg-clip-text text-transparent"
                style={{ backgroundImage: black > 0.5 ? "linear-gradient(180deg,#ffffff,#bfe3ff)" : "linear-gradient(180deg,#1b2a8f,#121a5c)", transition: "background-image 1.2s" }}
                initial={false}
                animate={t >= T.name ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: 26, filter: "blur(10px)" }}
                transition={{ duration: 0.7, delay: t >= T.end ? 0 : i * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {ch}
              </motion.span>
            ))}
          </span>
        </h1>
        <motion.p className="mt-3 text-lead font-semibold text-fg-2" initial={false} animate={{ opacity: t >= T.lift ? 1 : 0 }} transition={{ duration: 0.8 }}>
          Learn anything. Live it.
        </motion.p>

        <motion.div className="mt-9 w-full max-w-xs" initial={false} animate={t >= T.start ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }} style={{ pointerEvents: t >= T.start ? "auto" : "none" }}>
          {start}
        </motion.div>
      </main>

      {!done ? (
        <div className="fixed inset-x-0 bottom-[max(24px,env(safe-area-inset-bottom))] z-[63] flex items-center justify-center gap-3">
          {!sound ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-small font-semibold text-white/75 backdrop-blur">
              <Volume2 className="size-4" aria-hidden /> Tap anywhere for sound
            </span>
          ) : null}
          <button type="button" onClick={skip} className="rounded-full bg-white/10 px-4 py-2 text-small font-bold text-white/80 backdrop-blur hover:bg-white/20">
            Skip
          </button>
        </div>
      ) : null}

      {/* Room for the city and the river, which live in the sky behind every page */}
      <div className="pointer-events-none h-[clamp(110px,20vh,300px)]" aria-hidden />
    </div>
  );
}

/** The logo builds itself: the tile opens out of the light, the depth fills in, and each stroke flies home. */
function AssemblingLogo({ instant }: { instant: boolean }) {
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
        <clipPath id="gi-tile">
          <rect x="16" y="16" width="480" height="480" rx="112" />
        </clipPath>
        <clipPath id="gi-w">
          <path d={W} {...st} stroke="#000" />
        </clipPath>
      </defs>
      {/* the glow the logo is born in */}
      <motion.circle cx="256" cy="256" r="300" fill="#8fd3ff" initial={{ opacity: instant ? 0 : 0.5 }} animate={{ opacity: 0 }} transition={{ duration: 1.6, ease: "easeOut" }} style={{ filter: "blur(40px)" }} />
      <motion.g initial={{ scale: instant ? 1 : 0.4, opacity: instant ? 1 : 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.9, delay: d(0.15), ease }} style={{ transformOrigin: "256px 256px" }}>
        <rect x="16" y="16" width="480" height="480" rx="112" fill="url(#gi-bg)" />
        <rect x="17" y="17" width="478" height="478" rx="111" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="3" />
      </motion.g>
      <g clipPath="url(#gi-tile)">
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
      </g>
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

  return {
    play(now: number) {
      void ctx.resume();
      drone(ctx.currentTime, at(T.end, now));
      for (let ms = Math.max(now, T.orb + 300); ms < T.flash; ms += 180 + Math.random() * 380) crackle(at(ms, now));
      if (now < T.flash - 100) riser(at(Math.max(now, T.implode - 300), now), at(T.flash, now));
      if (now < T.flash + 100) impact(at(T.flash, now));
      if (now < T.logo + 1600) shimmer(at(T.logo + 1500, now));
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

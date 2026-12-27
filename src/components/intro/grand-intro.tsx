"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { pickWisVoice, speak } from "@/lib/speech";
import { CT, makeCosmos, STORY, storyAt } from "./cosmos";
import { filmAudio, renderScore } from "./film-sound";
import { F, ORB_SHIFT, T } from "./timing";
import { GlassLogo } from "@/components/brand/glass-logo";

/**
 * Wisdawn's opening film, about 35 seconds, shot like a slow space documentary on black: a supermassive black hole,
 * then Mercury to Pluto one slow shot at a time (each world turning as in a time-lapse, moons drifting past, nebulae
 * behind), Earth in silhouette as the Sun rises over its edge until the light fills the lens, the big bang in slow motion, an
 * electric orb in smoke and dust that collapses in a flash, and the Wisdawn W forming from its parts. The name rises
 * and, with a swell, the Start button. Pressing Start transforms everything: a glass tile forms behind the W, the logo
 * settles a little smaller, and night turns to day like a time-lapse into the living sky behind every page.
 * Drawn live (three.js and canvas) at the screen's own resolution, up to 4K; no video download. Letterbox bars, a
 * vignette and film grain give the space scenes a camera's look. An original score and the sound effects are made in
 * the browser (no recordings, nothing copyrighted) and kept in sync with the picture; browsers only allow sound after
 * a tap, so the film opens on "Tap to begin" (it starts silently by itself after a few seconds, and a tap anywhere
 * still brings the sound in). Always the whole film, no skipping; reduced-motion visitors see the last frame.
 */
const SEEN = "wisdawn-grand-intro";
/** The wall clock, read only from events and animation frames (never while rendering). */
const wall = () => performance.now();

const W = "M144 182 L202 336 L256 230 L310 336 L368 182";
const STROKES = ["M144 182 L202 336", "M202 336 L256 230", "M256 230 L310 336", "M310 336 L368 182"];

export function GrandIntro({ name, start }: { name: string; start: ReactNode }) {
  const cosmosA = useRef<HTMLCanvasElement>(null);
  const cosmosB = useRef<HTMLCanvasElement>(null);
  const grain = useRef<HTMLDivElement>(null);
  const orbCanvas = useRef<HTMLCanvasElement>(null);
  const logoBox = useRef<HTMLDivElement>(null);
  const clock = useRef({ origin: 0, offset: 0, running: false });
  const audio = useRef<ReturnType<typeof filmAudio> | null>(null);
  const score = useRef<Promise<AudioBuffer | null> | null>(null);
  const startTarget = useRef<HTMLElement | null>(null);
  const allowed = useRef(false);
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const [sound, setSound] = useState(false);
  const [bang, setBang] = useState(0);
  const [transform, setTransform] = useState(false);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const readyRef = useRef(false);
  const pending = useRef<null | { withSound: boolean }>(null);
  const transformRef = useRef(false);
  const soundOn = useRef(false);
  const done = t >= F.end;

  const now = () => (clock.current.running ? clock.current.offset + (wall() - clock.current.origin) : clock.current.offset);

  /** The film itself starts only once every image and effect is ready, so it never stutters at the start. */
  const startFilm = () => {
    if (clock.current.running) return;
    clock.current = { origin: wall(), offset: clock.current.offset, running: true };
    setRunning(true);
    setWaiting(false);
    audio.current?.play(now);
  };

  const begin = (withSound: boolean) => {
    if (withSound) enableSound();
    if (clock.current.running) return;
    if (readyRef.current) startFilm();
    else {
      pending.current = { withSound: withSound || Boolean(pending.current?.withSound) };
      setWaiting(true);
    }
  };

  /**
   * Sound can only start from a tap, and touch screens only count the moment the finger lifts, so every tap,
   * click or key unlocks it again until it plays. The voice is unlocked in the same tap.
   */
  const enableSound = () => {
    if (transform) return;
    if (audio.current) {
      audio.current.unlock();
      return;
    }
    setSound(true);
    soundOn.current = true;
    try {
      const a = filmAudio(score.current ?? (score.current = renderScore()));
      audio.current = a;
      a.unlock();
      if (clock.current.running) a.play(now);
    } catch {}
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      window.speechSynthesis?.speak(u);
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
      // Render the film's sound now, while the opening screen waits for a tap.
      else score.current = renderScore();
      localStorage.setItem(SEEN, "1");
    } catch {}
    const orb = orbCanvas.current && !reduce ? makeScene(orbCanvas.current, () => logoBox.current?.getBoundingClientRect() ?? null) : null;
    let cosmos: Awaited<ReturnType<typeof makeCosmos>> | null = null;
    const mounted = wall();
    let auto = 0;
    const onReady = () => {
      if (!alive || readyRef.current) return;
      readyRef.current = true;
      setReady(true);
      setProgress(1);
      // A tap while it was loading starts the film now; otherwise it starts silently a moment after the page opens.
      if (pending.current) startFilm();
      else auto = window.setTimeout(() => begin(false), Math.max(0, 3200 - (wall() - mounted)));
    };
    if (cosmosA.current && cosmosB.current && !reduce && clock.current.offset < CT.gone)
      void makeCosmos([cosmosA.current, cosmosB.current], (p) => alive && setProgress(p))
        .then((c) => {
          if (!alive) return c.dispose();
          cosmos = c;
          // Wait for the imagery and the music together (at most 12 s), so both are there from the first frame.
          void Promise.race([Promise.all([c.ready, score.current ?? Promise.resolve(null)]), new Promise((res) => window.setTimeout(res, 12_000))]).then(onReady);
        })
        .catch(onReady);
    else onReady();
    // Film grain: one noise tile, moved to a new spot every frame.
    if (grain.current) {
      const n = document.createElement("canvas");
      n.width = n.height = 160;
      const g = n.getContext("2d");
      if (g) {
        const img = g.createImageData(160, 160);
        for (let i = 0; i < img.data.length; i += 4) {
          const v = Math.random() * 255;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
          img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        grain.current.style.backgroundImage = `url(${n.toDataURL()})`;
      }
    }
    let last = -1;
    const said = new Set<number>();
    // The narration: each story line read softly as it appears, then "Welcome to Wisdawn" as the name rises.
    const lines: [string, number][] = [...STORY.map(([text, from]) => [text, from + 250] as [string, number]), ["Welcome to Wisdawn.", F.name + 200]];
    const tick = () => {
      const time = now();
      // After Start, the space scenes stop drawing and give back the graphics card, so the transformation runs smoothly.
      if (transformRef.current && cosmos) {
        cosmos.dispose();
        cosmos = null;
      }
      if (!transformRef.current) {
        if (time < CT.gone) cosmos?.draw(time);
        if (time > ORB_SHIFT && time < F.end + 2500) orb?.draw(time - ORB_SHIFT);
      }
      // Grain moves by transform only (no repaint), a new spot every frame.
      if (grain.current && time < CT.gone) grain.current.style.transform = `translate3d(${-Math.floor(Math.random() * 160)}px, ${-Math.floor(Math.random() * 160)}px, 0)`;
      if (clock.current.running && soundOn.current && !transformRef.current)
        lines.forEach(([text, at], i) => {
          if (!said.has(i) && time >= at && time < at + 1500) {
            said.add(i);
            speak(text, { accent: "en-GB", voiceName: pickWisVoice("en-GB")?.name, rate: 0.86, pitch: 0.96, label: "Wisdawn", quiet: true });
          } else if (!said.has(i) && time >= at + 1500) said.add(i);
        });
      const step = Math.min(F.end, Math.floor(time / 100) * 100);
      if (step !== last) {
        last = step;
        setT(step);
        setBang(time >= CT.bang - 120 && time < CT.bang + 1800 ? (time < CT.bang ? (time - CT.bang + 120) / 120 : 1 - ((time - CT.bang) / 1800) ** 0.7) : 0);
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
    transformRef.current = true;
    setTransform(true);
    if (audio.current) audio.current.transform();
    else {
      try {
        filmAudio(Promise.resolve(null)).transform();
      } catch {}
    }
    window.setTimeout(() => {
      allowed.current = true;
      startTarget.current?.click();
    }, 4400);
  };

  const stage = !running && !done;
  const line = running ? storyAt(t) : null;
  const black = transform ? 0 : 1;

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden" onPointerDown={() => (stage ? begin(true) : enableSound())} onPointerUp={() => enableSound()} onTouchEnd={() => enableSound()} onClick={() => enableSound()} onKeyDown={() => (stage ? begin(true) : enableSound())} data-film-ready={ready ? "1" : "0"}>
      <div className="pointer-events-none fixed inset-0 z-[60] bg-black transition-opacity duration-[3000ms] ease-in-out" style={{ opacity: black }} aria-hidden />
      {/* Night to day, like a time-lapse, when Start is pressed. */}
      {transform ? (
        <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden>
          {[
            ["linear-gradient(180deg,#05030f,#140a35)", [1, 1, 0, 0, 0]],
            ["linear-gradient(180deg,#1b1650,#5a3fb0)", [0, 1, 1, 0, 0]],
            ["linear-gradient(180deg,#3d6fd8,#ffb347)", [0, 0, 1, 1, 0]],
            ["linear-gradient(180deg,#8fd0ff,#e8f6ff)", [0, 0, 0, 1, 0]],
          ].map(([bg, o], i) => (
            <motion.div key={i} className="absolute inset-0" style={{ background: bg as string, willChange: "opacity" }} initial={{ opacity: (o as number[])[0] }} animate={{ opacity: o as number[] }} transition={{ duration: 3.4, times: [0, 0.3, 0.55, 0.8, 1], ease: "easeInOut" }} />
          ))}
        </div>
      ) : null}
      {/* The space scenes: two canvases take turns so each shot dissolves into the next. */}
      <div className="pointer-events-none fixed inset-0 z-[61] transition-opacity duration-700" style={{ opacity: t < CT.gone ? 1 : 0 }} aria-hidden>
        <canvas ref={cosmosA} className="absolute inset-0 size-full" style={{ opacity: 0 }} />
        <canvas ref={cosmosB} className="absolute inset-0 size-full" style={{ opacity: 0 }} />
      </div>
      <canvas ref={orbCanvas} className="pointer-events-none fixed inset-0 z-[61] size-full transition-opacity duration-1000" style={{ opacity: transform ? 0 : 1 }} aria-hidden />
      {/* A camera's look over the space scenes: vignette, grain and widescreen bars. */}
      <div className="pointer-events-none fixed inset-0 z-[62] transition-opacity duration-1000" style={{ opacity: t < CT.gone ? 1 : 0 }} aria-hidden>
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(0,0,0,0.6) 100%)" }} />
        <div className="absolute inset-0 overflow-hidden">
          <div ref={grain} className="absolute -inset-[160px] opacity-[0.05] will-change-transform" />
        </div>
        {(["top-0 origin-top", "bottom-0 origin-bottom"] as const).map((pos) => (
          <motion.div key={pos} className={`absolute inset-x-0 bg-black portrait:hidden ${pos}`} style={{ height: "min(9dvh, max(0px, calc((100dvh - 100vw / 2.39) / 2)))" }} initial={false} animate={{ scaleY: running && t < CT.bang ? 1 : 0 }} transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }} />
        ))}
      </div>
      <div className="pointer-events-none fixed inset-0 z-[62] bg-white" style={{ opacity: bang }} aria-hidden />

      {/* The story, one line at a time. */}
      {line ? (
        <p className="pointer-events-none fixed inset-x-0 bottom-[clamp(90px,17vh,170px)] z-[63] mx-auto max-w-[min(90vw,44rem)] px-6 text-center font-display text-[clamp(17px,2.3vw,30px)] font-[500] leading-snug tracking-[0.01em] text-white/90 transition-[opacity,filter,transform] duration-150 ease-linear" style={{ opacity: line.a, filter: `blur(${((1 - line.a) * 8).toFixed(1)}px)`, transform: `translateY(${((1 - line.a) * 6).toFixed(1)}px)`, textShadow: "0 2px 24px rgba(0,0,0,0.65)" }}>
          {line.text}
        </p>
      ) : null}



      <main id="main" className="relative z-[63] mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 pb-4 pt-12 text-center">
        <motion.div ref={logoBox} className="relative size-[min(62vw,250px,34dvh)]" animate={transform ? { scale: 0.84, y: -6 } : { scale: 1, y: 0 }} transition={{ duration: 1.8, ease: [0.2, 0.8, 0.2, 1] }}>
          {/* On Start, Wisdawn's liquid-glass animation forms the light, see-through tile round the W. */}
          {transform ? (
            <motion.div className="absolute inset-[-18%]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
              <GlassLogo tile={180} speed={1} className="size-full" />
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
                transition={{ duration: 1.1, delay: t >= F.end ? 0 : i * 0.1, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {ch}
              </motion.span>
            ))}
          </span>
        </h1>
        <motion.p className={transform ? "mt-3 text-lead font-semibold text-fg-2" : "mt-3 text-lead font-semibold text-white/70"} initial={false} animate={{ opacity: t >= F.swell ? 1 : 0 }} transition={{ duration: 1.4 }}>
          Learn anything. Live it.
        </motion.p>
        <motion.div className="mt-9 w-full max-w-xs" onClickCapture={onStartCapture} initial={false} animate={t >= F.start ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 22, scale: 0.96 }} transition={{ duration: 1.8, ease: [0.2, 0.8, 0.2, 1] }} style={{ pointerEvents: t >= F.start ? "auto" : "none" }}>
          {start}
        </motion.div>
      </main>

      {stage ? (
        <button type="button" onClick={() => begin(true)} className="fixed inset-0 z-[64] grid place-items-center">
          <span className="grid justify-items-center gap-3 text-white">
            <span className="font-display text-[clamp(18px,2.6vw,26px)] font-[600] tracking-[0.35em] text-white/90">TAP TO BEGIN</span>
            {/* The film loads its 4K imagery first, so it plays smoothly from the first frame. */}
            <span className="h-[2px] w-[min(46vw,220px)] overflow-hidden rounded-full bg-white/10 transition-opacity duration-700" style={{ opacity: ready ? 0 : 1 }} aria-hidden>
              <span className="block h-full rounded-full bg-white/70 transition-[width] duration-300" style={{ width: `${Math.round(Math.max(0.04, progress) * 100)}%` }} />
            </span>
            <span className="text-small font-semibold text-white/55 transition-opacity duration-500" style={{ opacity: waiting && !ready ? 1 : 0 }} aria-live="polite">
              {waiting && !ready ? "Preparing the film" : ""}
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
      <motion.circle cx="256" cy="256" r="260" fill="#8fd3ff" initial={{ opacity: instant ? 0 : 0.5 }} animate={{ opacity: 0 }} transition={{ duration: 2.2, ease: "easeOut" }} style={{ filter: "blur(40px)" }} />

      <motion.g animate={alive ? { y: [0, -6, 0] } : { y: 0 }} transition={alive ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}>
        <motion.g initial={{ opacity: instant ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: d(1.3) }}>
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
              transition={{ duration: 1.6, delay: d(0.45 + n * 0.18), ease }}
              style={{ transformOrigin: "256px 256px" }}
            >
              <path d={STROKES[k]} {...st} stroke={k % 2 ? "url(#gi-deep)" : "url(#gi-lite)"} />
            </motion.g>
          ))}
          <motion.rect x="-140" y="140" width="80" height="240" fill="url(#gi-shine)" clipPath="url(#gi-w)" initial={{ x: instant ? 700 : -140 }} animate={{ x: 700 }} transition={{ duration: 1.8, delay: d(2.3), ease: "easeInOut" }} style={{ transform: "skewX(-18deg)" }} />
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

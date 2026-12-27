"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { pickWisVoice, speak } from "@/lib/speech";
import { CT, makeCosmos, STORY, storyAt } from "./cosmos";
import { filmAudio, renderScore, type Score } from "./film-sound";
import { F } from "./timing";
import { GlassLogo } from "@/components/brand/glass-logo";
import { TextShimmer } from "@/components/ui/text-shimmer";

/**
 * Wisdawn's opening film, about 33 seconds, shot like a slow space documentary on black: a ray-traced black hole,
 * Mercury to Pluto one slow shot at a time, Earth in silhouette as the Sun rises over its edge, and the big bang in slow
 * motion. It opens on "Tap to begin"; a tap brings a short "Put on your headphones" moment, then the film. As the big
 * bang's light fades, the start screen comes in on a soft dark background: the Wisdawn logo (the platinum ribbon W on
 * its royal tile, a gold light circling it) builds itself and stays alive, the name rises and, with a swell, the Start
 * button. Pressing Start (or waiting a few seconds, when Wisdawn carries on by itself) transforms everything: night
 * turns to day like a time-lapse into the living sky, then on to setup. Seven story lines are spoken by a soft
 * narrator over an orchestral score with sound effects, all recorded once into public/audio/intro-film.m4a
 * (scripts/intro-score), so the film only downloads and decodes its sound.
 * Drawn live (three.js) at the screen's own resolution, up to 4K. The film starts as soon as its opening shots and
 * sound are ready (later imagery loads while it plays); browsers only allow sound after a tap (it starts silently by
 * itself after a few seconds, and a tap anywhere still brings the sound in). Always the whole film, no skipping;
 * reduced-motion visitors see the last frame.
 */
const SEEN = "wisdawn-grand-intro";
/** After the film, how long the living logo holds before Wisdawn moves on by itself, as if Start were pressed (ms). */
const AUTO_MS = 3600;
/** How long the "Put on your headphones" moment holds after the tap (ms). */
const PHONES_MS = 3000;
/** The wall clock, read only from events and animation frames (never while rendering). */
const wall = () => performance.now();

// The Wisdawn W (the same geometry as the app icon).
const W = "M144 182 L202 336 L256 230 L310 336 L368 182";
const STROKES = ["M144 182 L202 336", "M202 336 L256 230", "M256 230 L310 336", "M310 336 L368 182"];

export function GrandIntro({ name, start }: { name: string; start: ReactNode }) {
  const cosmosA = useRef<HTMLCanvasElement>(null);
  const cosmosB = useRef<HTMLCanvasElement>(null);
  const grain = useRef<HTMLDivElement>(null);
  const logoBox = useRef<HTMLDivElement>(null);
  const clock = useRef({ origin: 0, offset: 0, running: false });
  const audio = useRef<ReturnType<typeof filmAudio> | null>(null);
  const score = useRef<Promise<Score> | null>(null);
  const voiced = useRef(false);
  const startTarget = useRef<HTMLElement | null>(null);
  const startBox = useRef<HTMLDivElement>(null);
  const autoGo = useRef(false);
  const allowed = useRef(false);
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const [sound, setSound] = useState(false);
  const [bang, setBang] = useState(0);
  const [transform, setTransform] = useState(false);
  const [ready, setReady] = useState(false);
  const [waiting, setWaiting] = useState(false);
  // "Put on your headphones": a short moment after the tap, before the film (it also covers any last loading).
  const [phones, setPhones] = useState(false);
  const phonesHold = useRef(false);
  const readyRef = useRef(false);
  const pending = useRef<null | { withSound: boolean }>(null);
  const transformRef = useRef(false);
  const transformAt = useRef(0);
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
    pending.current = { withSound: withSound || Boolean(pending.current?.withSound) };
    setWaiting(true);
    // A tap brings the headphones moment first; the film follows once it has played and everything is ready.
    if (withSound && !phonesHold.current && !phones) {
      phonesHold.current = true;
      setPhones(true);
      window.setTimeout(() => {
        phonesHold.current = false;
        if (readyRef.current) startFilm();
      }, PHONES_MS);
      return;
    }
    if (readyRef.current && !phonesHold.current) startFilm();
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
      const a = filmAudio(score.current ?? (score.current = renderScore().then((sc) => ((voiced.current = Boolean(sc?.voiced)), sc))));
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
      else score.current = renderScore().then((sc) => ((voiced.current = Boolean(sc?.voiced)), sc));
      localStorage.setItem(SEEN, "1");
    } catch {}
    let cosmos: Awaited<ReturnType<typeof makeCosmos>> | null = null;
    const mounted = wall();
    let auto = 0;
    const onReady = () => {
      if (!alive || readyRef.current) return;
      readyRef.current = true;
      setReady(true);
      // A tap while it was loading starts the film now; otherwise it starts silently a moment after the page opens.
      if (pending.current && !phonesHold.current) startFilm();
      else auto = window.setTimeout(() => begin(false), Math.max(0, 3200 - (wall() - mounted)));
    };
    if (cosmosA.current && cosmosB.current && !reduce && clock.current.offset < CT.gone)
      void makeCosmos([cosmosA.current, cosmosB.current])
        .then((c) => {
          if (!alive) return c.dispose();
          cosmos = c;
          // Wait for the imagery and the music together (at most 7 s), so both are there from the first frame.
          void Promise.race([Promise.all([c.ready, score.current ?? Promise.resolve(null)]), new Promise((res) => window.setTimeout(res, 7000))]).then(onReady);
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
    // Fallback narration: each story line read softly as it appears, then "Welcome to Wisdawn" as the name rises.
    const lines: [string, number][] = [...STORY.map(([text, from]) => [text, from + 250] as [string, number]), ["Welcome to Wisdawn.", F.name + 200]];
    const tick = () => {
      const time = now();
      // Once the space film has faded out (or after Start), it stops drawing and gives back the graphics card.
      if (transformRef.current || time > CT.gone + 1200) {
        if (cosmos && (!transformRef.current || wall() - transformAt.current > 1400)) {
          cosmos.dispose();
          cosmos = null;
        }
      } else cosmos?.draw(time);
      // Once the logo has built and lived for a moment, carry on by itself: the same transformation as pressing Start.
      if (clock.current.running && !transformRef.current && !autoGo.current && time >= F.end + AUTO_MS) {
        autoGo.current = true;
        (startBox.current?.querySelector("a,button") as HTMLElement | null)?.click();
      }
      // Grain moves by transform only (no repaint), a new spot every frame.
      if (grain.current && time < CT.gone) grain.current.style.transform = `translate3d(${-Math.floor(Math.random() * 160)}px, ${-Math.floor(Math.random() * 160)}px, 0)`;
      // The narrator is in the recorded score; the browser reads the lines only if that recording couldn't load.
      if (clock.current.running && soundOn.current && !voiced.current && !transformRef.current)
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
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onResize = () => cosmos?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      alive = false;
      window.clearTimeout(auto);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      cosmos?.dispose();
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
    transformAt.current = wall();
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
      {/* The start screen's soft dark background, which the space film fades into. */}
      <div className="pointer-events-none fixed inset-0 z-[60] transition-opacity duration-[1800ms] ease-in-out" style={{ opacity: !transform && t >= CT.gone - 900 ? 1 : 0, background: "radial-gradient(130% 95% at 50% 34%, #34417a 0%, #222b58 38%, #161c3d 72%, #10152f 100%)" }} aria-hidden />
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
      <div className="pointer-events-none fixed inset-0 z-[61] transition-opacity duration-[1400ms] ease-out" style={{ opacity: transform || t >= CT.gone - 900 ? 0 : 1 }} aria-hidden>
        <canvas ref={cosmosA} className="absolute inset-0 size-full" style={{ opacity: 0 }} />
        <canvas ref={cosmosB} className="absolute inset-0 size-full" style={{ opacity: 0 }} />
      </div>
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

      {/* The story, one line at a time, each word drifting in out of a blur as the narrator reaches it (after Aceternity's
          Text Generate Effect, https://21st.dev/@manuarora700/components/text-generate-effect, timed by the film's clock). */}
      {line ? (
        <p key={line.text} className="pointer-events-none fixed inset-x-0 bottom-[clamp(90px,17vh,170px)] z-[63] mx-auto max-w-[min(90vw,46rem)] px-6 text-center font-display text-[clamp(17px,2.3vw,30px)] font-[500] leading-snug tracking-[0.01em] text-white/90 transition-opacity duration-300" style={{ opacity: line.a, textShadow: "0 2px 24px rgba(0,0,0,0.65)" }}>
          {line.text.split(" ").map((word, i) => {
            const k = Math.max(0, Math.min(1, (line.since - 250 - i * 190) / 650));
            return (
              <span key={i} className="inline-block transition-[opacity,filter,transform] duration-200 ease-out" style={{ opacity: k, filter: `blur(${((1 - k) * 9).toFixed(1)}px)`, transform: `translateY(${((1 - k) * 5).toFixed(1)}px)` }}>
                {word}
                {"\u00a0"}
              </span>
            );
          })}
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
        <motion.div ref={startBox} className="mt-9 w-full max-w-xs" onClickCapture={onStartCapture} initial={false} animate={t >= F.start ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 22, scale: 0.96 }} transition={{ duration: 1.8, ease: [0.2, 0.8, 0.2, 1] }} style={{ pointerEvents: t >= F.start ? "auto" : "none" }}>
          {start}
        </motion.div>
      </main>

      {phones ? <Headphones gone={running} /> : null}
      {stage ? (
        <button type="button" onClick={() => begin(true)} className="fixed inset-0 z-[64] grid place-items-center">
          <span className="grid justify-items-center gap-3 text-white">
            <span className="font-display text-[clamp(18px,2.6vw,26px)] font-[600] tracking-[0.35em] transition-opacity duration-700" style={{ opacity: waiting || phones ? 0 : 1 }}>
              <TextShimmer duration={2.8}>TAP TO BEGIN</TextShimmer>
            </span>

          </span>
        </button>
      ) : null}

      {/* Room for the city and the river, which live in the sky behind every page */}
      <div className="pointer-events-none h-[clamp(110px,20vh,300px)]" aria-hidden />
    </div>
  );
}

/**
 * "Put on your headphones", for a moment after the tap: a pair of headphones draws itself in light, sound rings open
 * from the ear cups and the words arrive one by one out of a blur. It dissolves as the film begins.
 */
function Headphones({ gone }: { gone: boolean }) {
  const still = useReducedMotion() ?? false;
  const ease = [0.2, 0.8, 0.2, 1] as const;
  const draw = (delay: number) => ({ initial: { pathLength: still ? 1 : 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, transition: { duration: 1.3, delay, ease } });
  const words = "Put on your headphones".split(" ");
  return (
    <motion.div className="pointer-events-none fixed inset-0 z-[65] grid place-items-center" initial={{ opacity: 0 }} animate={gone ? { opacity: 0, filter: "blur(10px)", scale: 1.04 } : { opacity: 1, filter: "blur(0px)", scale: 1 }} transition={{ duration: gone ? 1.1 : 0.6, ease }} aria-live="polite">
      <div className="grid justify-items-center gap-7 text-white">
        <svg viewBox="0 0 200 170" className="w-[clamp(120px,18vw,180px)] overflow-visible" aria-hidden>
          <defs>
            <linearGradient id="hp-line" x1="0" y1="0" x2="200" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#bcd0ff" />
              <stop offset="0.5" stopColor="#ffffff" />
              <stop offset="1" stopColor="#bcd0ff" />
            </linearGradient>
            <filter id="hp-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* sound rings opening out of each ear cup */}
          {!still
            ? [0, 1, 2].map((k) =>
                [
                  { cx: 38, dir: -1 },
                  { cx: 162, dir: 1 },
                ].map(({ cx, dir }) => (
                  <motion.path
                    key={`${cx}-${k}`}
                    d={`M ${cx + dir * 22} 92 a 34 34 0 0 ${dir > 0 ? 1 : 0} 0 44`}
                    fill="none"
                    stroke="#9fc2ff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ opacity: 0, x: 0 }}
                    animate={{ opacity: [0, 0.8, 0], x: [0, dir * 26] }}
                    transition={{ duration: 1.8, delay: 1.2 + k * 0.6, repeat: Infinity, repeatDelay: 0, ease: "easeOut" }}
                  />
                )),
              )
            : null}
          <g filter="url(#hp-glow)" fill="none" stroke="url(#hp-line)" strokeLinecap="round" strokeLinejoin="round">
            {/* the band */}
            <motion.path d="M 40 104 V 84 a 60 60 0 0 1 120 0 V 104" strokeWidth="7" {...draw(0.1)} />
            {/* the ear cups */}
            <motion.rect x="24" y="96" width="30" height="52" rx="13" strokeWidth="6" {...draw(0.55)} />
            <motion.rect x="146" y="96" width="30" height="52" rx="13" strokeWidth="6" {...draw(0.55)} />
          </g>
        </svg>
        <p className="font-display text-[clamp(20px,2.8vw,32px)] font-[600] tracking-[0.02em]">
          {words.map((w, i) => (
            <motion.span key={i} className="inline-block" initial={{ opacity: 0, y: 8, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.7, delay: 0.7 + i * 0.16, ease }}>
              {w}
              {"\u00a0"}
            </motion.span>
          ))}
        </p>
        <motion.p className="-mt-4 text-[clamp(13px,1.4vw,16px)] font-medium tracking-[0.04em] text-white/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.5 }}>
          The film is made for sound
        </motion.p>
      </div>
    </motion.div>
  );
}

/** The gold light's orbit round the W (in the logo's 512 grid): an ellipse, tilted, centred on the W. */
const ORB = { cx: 256, cy: 268, rx: 198, ry: 62, tilt: -12 };
const TRAIL = 7;

/**
 * The Wisdawn logo builds itself, then stays alive: the royal tile opens out of the glow, each stroke of the platinum
 * ribbon W flies home and the depth fills in. Then a small gold light comes in and circles the W all the time, passing
 * behind it at the top and in front of it at the bottom, with a fading trail; its orbit slowly tilts, widens and
 * changes pace, so it roams rather than spinning like a machine. The W floats gently above its shadow, a sheen passes
 * every few seconds, its glow breathes, and the whole tile leans slightly towards the pointer. Still for reduced motion.
 */
function AssemblingLogo({ instant, alive }: { instant: boolean; alive: boolean }) {
  const still = useReducedMotion() ?? false;
  const live = alive && !still;
  const from = [
    { x: -220, y: -160, rotate: -40 },
    { x: -60, y: 240, rotate: 30 },
    { x: 80, y: -260, rotate: -25 },
    { x: 240, y: 140, rotate: 45 },
  ];
  const ease = [0.16, 1, 0.3, 1] as const;
  const d = (s: number) => (instant ? 0 : s);
  const st = { fill: "none", strokeWidth: 60, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  // Leaning towards the pointer, on a soft spring.
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const rotateY = useSpring(tx, { stiffness: 60, damping: 14 });
  const rotateX = useSpring(ty, { stiffness: 60, damping: 14 });
  useEffect(() => {
    if (!live) {
      tx.set(0);
      ty.set(0);
      return;
    }
    const move = (e: PointerEvent) => {
      tx.set(((e.clientX / window.innerWidth) * 2 - 1) * 9);
      ty.set(-((e.clientY / window.innerHeight) * 2 - 1) * 7);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [live, tx, ty]);
  // The roaming gold light: two copies of each trail dot, one behind the W and one in front; each frame shows the one
  // on the side of the orbit the dot is on. Moved by attribute, outside React, every animation frame.
  const back = useRef<(SVGGElement | null)[]>([]);
  const front = useRef<(SVGGElement | null)[]>([]);
  const orbitOn = !still && (alive || instant);
  useEffect(() => {
    if (!orbitOn) return;
    let raf = 0;
    const t0 = performance.now();
    const born = alive ? 0 : 2600;
    const tick = () => {
      const s = (performance.now() - t0) / 1000;
      const fade = Math.min(1, Math.max(0, (s * 1000 - born) / 900));
      // Pace, width and tilt drift on slow, unrelated cycles, so the path never quite repeats.
      const phase = (k: number) => {
        const u = s - k * 0.075;
        return u * 0.9 + Math.sin(u * 0.23) * 0.9 + Math.sin(u * 0.071 + 1.3) * 1.4;
      };
      const rx = ORB.rx + Math.sin(s * 0.17) * 12;
      const ry = ORB.ry + Math.sin(s * 0.11 + 0.8) * 18;
      const tilt = ((ORB.tilt + Math.sin(s * 0.09) * 11 + Math.sin(s * 0.043 + 2) * 6) * Math.PI) / 180;
      const c = Math.cos(tilt);
      const n = Math.sin(tilt);
      for (let k = 0; k < TRAIL; k++) {
        const th = phase(k);
        const ex = Math.cos(th) * rx;
        const ey = Math.sin(th) * ry;
        const x = ORB.cx + ex * c - ey * n;
        const y = ORB.cy + ex * n + ey * c;
        const near = Math.sin(th) >= 0;
        const z = 0.84 + 0.16 * Math.sin(th);
        const op = (k === 0 ? 1 : 0.5 - k * 0.06) * fade;
        const tf = `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${z.toFixed(3)})`;
        const bk = back.current[k];
        const fr = front.current[k];
        if (bk) {
          bk.setAttribute("transform", tf);
          bk.setAttribute("opacity", near ? "0" : op.toFixed(3));
        }
        if (fr) {
          fr.setAttribute("transform", tf);
          fr.setAttribute("opacity", near ? op.toFixed(3) : "0");
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [orbitOn, alive]);
  const dots = (into: React.MutableRefObject<(SVGGElement | null)[]>) =>
    Array.from({ length: TRAIL }, (_, k) => TRAIL - 1 - k).map((k) => (
      <g key={k} ref={(el) => void (into.current[k] = el)} opacity="0">
        {k === 0 ? <circle r="42" fill="url(#gi-gglow)" /> : null}
        <circle r={k === 0 ? 17 : 11 - k} fill="url(#gi-gold)" />
      </g>
    ));
  const float = { duration: 5.2, repeat: Infinity, ease: "easeInOut" } as const;
  return (
    <div className="relative size-full" style={{ perspective: 900 }}>
      {/* the glow the logo is born in, breathing once it is alive */}
      <motion.div
        className="pointer-events-none absolute inset-[-22%] rounded-full"
        style={{ background: "radial-gradient(closest-side, rgba(110,80,255,0.55), rgba(75,60,230,0.2) 55%, rgba(75,60,230,0) 100%)" }}
        initial={{ opacity: instant ? 0.6 : 0, scale: 0.8 }}
        animate={live ? { opacity: [0.5, 0.8, 0.5], scale: [1, 1.07, 1] } : { opacity: 0.6, scale: 1 }}
        transition={live ? { duration: 4.6, repeat: Infinity, ease: "easeInOut" } : { duration: 2, delay: d(0.2), ease: "easeOut" }}
        aria-hidden
      />
      <motion.div className="size-full" style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
        <svg viewBox="0 0 512 512" className="size-full overflow-visible" role="img" aria-label="Wisdawn">
          <defs>
            {/* the royal tile: a deeper, richer version of the Start button's violet-to-blue (scripts/brand/make-logo.py) */}
            <linearGradient id="gi-bg" x1="-47" y1="81" x2="559" y2="431" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#4b25d9" />
              <stop offset="0.48" stopColor="#2f2bb4" />
              <stop offset="1" stopColor="#173aa6" />
            </linearGradient>
            <radialGradient id="gi-glow" cx="256" cy="150" r="300" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#9d8cff" stopOpacity="0.55" />
              <stop offset="0.55" stopColor="#6f63ff" stopOpacity="0.12" />
              <stop offset="1" stopColor="#6f63ff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="gi-shade" x1="0" y1="260" x2="0" y2="512" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#0a0738" stopOpacity="0" />
              <stop offset="1" stopColor="#0a0738" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="gi-lite" x1="0" y1="150" x2="0" y2="372" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.6" stopColor="#eef1ff" />
              <stop offset="1" stopColor="#d3dbff" />
            </linearGradient>
            <linearGradient id="gi-deep" x1="0" y1="180" x2="0" y2="372" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#dfe4ff" />
              <stop offset="0.6" stopColor="#b7c2fb" />
              <stop offset="1" stopColor="#97a3f0" />
            </linearGradient>
            <radialGradient id="gi-gold">
              <stop offset="0" stopColor="#fff3c4" />
              <stop offset="0.55" stopColor="#ffc93f" />
              <stop offset="1" stopColor="#e9940f" />
            </radialGradient>
            <radialGradient id="gi-gglow">
              <stop offset="0" stopColor="#ffd25e" stopOpacity="0.6" />
              <stop offset="1" stopColor="#ffd25e" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="gi-rim" x1="0" y1="16" x2="0" y2="496" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#9fb0ff" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="gi-shine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.6" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <filter id="gi-soft" x="-30%" y="-60%" width="160%" height="220%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <clipPath id="gi-clip">
              <rect x="16" y="16" width="480" height="480" rx="112" />
            </clipPath>
            <clipPath id="gi-w">
              <path d={W} {...st} stroke="#000" />
            </clipPath>
          </defs>
          {/* the tile */}
          <motion.g initial={instant ? false : { opacity: 0, scale: 0.82 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.3, delay: d(0.1), ease }} style={{ transformOrigin: "256px 256px" }}>
            <g clipPath="url(#gi-clip)">
              <rect width="512" height="512" fill="url(#gi-bg)" />
              <rect width="512" height="512" fill="url(#gi-glow)" />
              <rect width="512" height="512" fill="url(#gi-shade)" />
              <motion.ellipse cx="256" cy="392" rx="122" ry="15" fill="#05031f" filter="url(#gi-soft)" initial={{ opacity: instant ? 0.55 : 0 }} animate={live ? { opacity: [0.55, 0.36, 0.55], scaleX: [1, 0.86, 1] } : { opacity: 0.55, scaleX: 1 }} transition={live ? float : { duration: 0.9, delay: d(1.3) }} style={{ transformOrigin: "256px 392px" }} />
              {/* the gold light, on the far side of its orbit (behind the W) */}
              {orbitOn ? <g>{dots(back)}</g> : null}
            </g>
            <rect x="17.5" y="17.5" width="477" height="477" rx="110.5" fill="none" stroke="url(#gi-rim)" strokeWidth="3" />
          </motion.g>

          {/* the W, floating */}
          <motion.g animate={live ? { y: [0, -11, 0] } : { y: 0 }} transition={live ? float : { duration: 0.4 }}>
            <g transform="translate(0 -6)">
              <motion.g initial={{ opacity: instant ? 1 : 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: d(1.3) }}>
                {Array.from({ length: 14 }, (_, i) => (
                  <path key={i} d={W} {...st} stroke={i < 5 ? "#0d0940" : i < 10 ? "#17106a" : "#231a92"} transform={`translate(0 ${((14 - i) * 1.6).toFixed(1)})`} />
                ))}
              </motion.g>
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
              {/* a sheen of light passing over the W, again every few seconds */}
              <motion.rect x="0" y="120" width="80" height="280" fill="url(#gi-shine)" clipPath="url(#gi-w)" initial={{ x: -160 }} animate={{ x: [-160, 640] }} transition={{ duration: 1.9, delay: d(2.3), ease: "easeInOut", repeat: still ? 0 : Infinity, repeatDelay: 4.4 }} style={{ transform: "skewX(-18deg)" }} />
            </g>
          </motion.g>
          {/* the gold light, on the near side of its orbit (in front of the W) */}
          {orbitOn ? <g clipPath="url(#gi-clip)">{dots(front)}</g> : null}
        </svg>
      </motion.div>
    </div>
  );
}


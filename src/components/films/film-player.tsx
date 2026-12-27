"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play, RotateCcw, X } from "lucide-react";
import { makeCosmos } from "@/components/intro/cosmos";
import { pickWisVoice, speak, stopSpeech } from "@/lib/speech";
import { filmLength, filmLines, type WisFilm } from "@/lib/wis-films";

type Stage = "loading" | "ready" | "playing" | "ended";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const filmDate = (f: WisFilm) => {
  const d = new Date(f.release);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

/**
 * A Wis Film, full screen: the same live engine as the opening film draws it shot by shot, the lines appear word by
 * word as the narrator reaches them, and the recorded score plays in step. It opens on its title card with a Play
 * button (browsers only allow sound after a tap) and ends on a card with the next film's title and date.
 */
export function FilmPlayer({ film, next, onClose }: { film: WisFilm; next: WisFilm; onClose: () => void }) {
  const a = useRef<HTMLCanvasElement>(null);
  const b = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const [t, setT] = useState(0);
  const engine = useRef<Awaited<ReturnType<typeof makeCosmos>> | null>(null);
  const sound = useRef<{ ctx: AudioContext; buffer: AudioBuffer | null; src: AudioBufferSourceNode | null; pad: (() => void) | null } | null>(null);
  const clock = useRef({ origin: 0, running: false });
  const length = filmLength(film);
  const lines = filmLines(film);

  // Build the film's scenes and fetch its soundtrack while the title card shows.
  useEffect(() => {
    let alive = true;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    sound.current = { ctx, buffer: null, src: null, pad: null };
    const track = fetch(`/audio/films/${film.id}.m4a`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((buf) => ctx.decodeAudioData(buf))
      .then((buffer) => {
        if (sound.current) sound.current.buffer = buffer;
      })
      .catch(() => {});
    let raf = 0;
    if (a.current && b.current)
      void makeCosmos([a.current, b.current], undefined, { shots: film.shots, ending: film.ending, seed: film.n * 7 + film.variant * 101 })
        .then(async (c) => {
          if (!alive) return c.dispose();
          engine.current = c;
          c.draw(0);
          await Promise.race([Promise.all([c.ready, track]), new Promise((res) => window.setTimeout(res, 8000))]);
          if (alive) setStage("ready");
        })
        .catch(() => alive && setStage("ready"));
    const tick = () => {
      const c = engine.current;
      if (c && clock.current.running) {
        const time = performance.now() - clock.current.origin;
        c.draw(time);
        setT(Math.floor(time / 100) * 100);
        if (time > length + 400) {
          clock.current.running = false;
          setStage("ended");
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onResize = () => engine.current?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      engine.current?.dispose();
      engine.current = null;
      stopSpeech();
      const s = sound.current;
      try {
        s?.src?.stop();
        s?.pad?.();
        void s?.ctx.close();
      } catch {}
    };
    // One film per player.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Without a recording: the device reads each line as it appears, over a soft pad.
  const spoken = useRef(new Set<number>());
  useEffect(() => {
    if (stage !== "playing" || sound.current?.buffer) return;
    lines.forEach(([text, from], i) => {
      if (t >= from && t < from + 1200 && !spoken.current.has(i)) {
        spoken.current.add(i);
        speak(text, { accent: "en-GB", voiceName: pickWisVoice("en-GB")?.name, rate: 0.88, pitch: 0.96, label: film.title, quiet: true });
      }
    });
  }, [t, stage, lines, film.title]);

  const play = () => {
    const s = sound.current;
    if (!s) return;
    void s.ctx.resume();
    spoken.current.clear();
    try {
      s.src?.stop();
      s.pad?.();
    } catch {}
    if (s.buffer) {
      const src = s.ctx.createBufferSource();
      src.buffer = s.buffer;
      src.connect(s.ctx.destination);
      src.start();
      s.src = src;
    } else s.pad = softPad(s.ctx, length);
    clock.current = { origin: performance.now(), running: true };
    setT(0);
    setStage("playing");
  };

  const line = stage === "playing" ? lines.find(([, from, to]) => t >= from && t < to) : undefined;
  const since = line ? t - line[1] : 0;
  const ending = line ? Math.max(0, Math.min(1, (line[2] - t) / 600)) : 1;

  return (
    <motion.div className="fixed inset-0 z-[90] bg-black text-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} role="dialog" aria-label={`Wis Film: ${film.title}`}>
      <div className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: stage === "playing" ? 1 : 0.25 }}>
        <canvas ref={a} className="absolute inset-0 size-full" style={{ opacity: 0 }} />
        <canvas ref={b} className="absolute inset-0 size-full" style={{ opacity: 0 }} />
      </div>
      {/* the film opens from black */}
      <div className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-[1600ms]" style={{ opacity: stage === "playing" && t > 200 ? 0 : 1 }} />
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)" }} />

      {line ? (
        <p key={line[0]} className="pointer-events-none absolute inset-x-0 bottom-[clamp(70px,14vh,150px)] mx-auto max-w-[min(90vw,46rem)] px-6 text-center font-display text-[clamp(17px,2.3vw,28px)] font-[500] leading-snug" style={{ opacity: ending, textShadow: "0 2px 24px rgba(0,0,0,0.7)" }}>
          {line[0].split(" ").map((w, i) => {
            const k = Math.max(0, Math.min(1, (since - 250 - i * 170) / 600));
            return (
              <span key={i} className="inline-block transition-[opacity,filter,transform] duration-200 ease-out" style={{ opacity: k, filter: `blur(${((1 - k) * 8).toFixed(1)}px)`, transform: `translateY(${((1 - k) * 5).toFixed(1)}px)` }}>
                {w}
                {"\u00a0"}
              </span>
            );
          })}
        </p>
      ) : null}

      <AnimatePresence>
        {stage !== "playing" ? (
          <motion.div key={stage} className="absolute inset-0 grid place-items-center px-6 text-center" initial={{ opacity: 0, filter: "blur(8px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.8 }}>
            {stage === "ended" ? (
              <div className="grid justify-items-center gap-4">
                <p className="text-small font-bold tracking-[0.12em] text-white/60">Wis Films</p>
                <p className="font-display text-[clamp(24px,4vw,44px)] font-[700]">Next: {next.title}</p>
                <p className="max-w-md text-body text-white/70">{next.logline}</p>
                <p className="text-small font-semibold text-white/55">Arrives on 1 {filmDate(next)}</p>
                <div className="mt-2 flex gap-3">
                  <button type="button" onClick={play} className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-bold text-[#1b1670]">
                    <RotateCcw className="size-5" aria-hidden /> Watch again
                  </button>
                  <button type="button" onClick={onClose} className="inline-flex h-12 items-center rounded-full border-2 border-white/30 px-6 font-bold">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid justify-items-center gap-4">
                <p className="text-small font-bold tracking-[0.12em] text-white/60">Wis Films · No. {film.n} · {filmDate(film)}</p>
                <h2 className="font-display text-[clamp(30px,6vw,68px)] font-[700] leading-none tracking-[-0.02em]">{film.title}</h2>
                <p className="max-w-lg text-body text-white/75">{film.logline}</p>
                <button type="button" onClick={play} disabled={stage === "loading"} className="mt-3 inline-flex h-14 items-center gap-2 rounded-full bg-white px-8 text-lead font-bold text-[#1b1670] shadow-[0_18px_50px_-12px_rgb(120_100_255/0.9)] transition-opacity disabled:opacity-60">
                  {stage === "loading" ? (
                    <>
                      <span className="size-5 animate-spin rounded-full border-[3px] border-[#1b1670] border-t-transparent" aria-hidden /> Getting the film ready
                    </>
                  ) : (
                    <>
                      <Play className="size-5" aria-hidden /> Play film
                    </>
                  )}
                </button>
                <p className="text-caption font-semibold text-white/45">Best with headphones</p>
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button type="button" onClick={onClose} aria-label="Close the film" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 backdrop-blur transition-colors hover:bg-white/20">
        <X className="size-5" aria-hidden />
      </button>
    </motion.div>
  );
}

/** A soft, slowly breathing pad for a film whose recording couldn't load (so the device's voice isn't alone). */
function softPad(ctx: AudioContext, ms: number) {
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, ctx.currentTime);
  out.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 3);
  out.gain.setValueAtTime(0.05, ctx.currentTime + ms / 1000 - 3);
  out.gain.linearRampToValueAtTime(0, ctx.currentTime + ms / 1000);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 900;
  lp.connect(out).connect(ctx.destination);
  const oscs = [130.81, 196, 246.94, 329.63].map((f, i) => {
    const o = ctx.createOscillator();
    o.type = i % 2 ? "triangle" : "sine";
    o.frequency.value = f;
    o.detune.value = (i - 1.5) * 4;
    o.connect(lp);
    o.start();
    return o;
  });
  return () => oscs.forEach((o) => o.stop());
}

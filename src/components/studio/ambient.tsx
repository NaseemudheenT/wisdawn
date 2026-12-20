"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Headphones } from "lucide-react";
import { cn } from "@/lib/cn";
import { Switch } from "@/components/ui/fields";

/**
 * Calm music and nature sounds, made live in the browser with the Web Audio API.
 * Music: a few very soft piano notes at a time, with long quiet rests, through a gentle reverb.
 * Nature follows the sky: birds in the morning, a light breeze by day, wind in the
 * evening, crickets at night, and rain, thunder, wind and snow-hush with the weather.
 */

const KEY = "wisdawn-ambient";
export type Mood = "calm" | "focus" | "dawn" | "night" | "joy";
type Setting = { on: boolean; music: number; nature: number; mood?: Mood };
const DEFAULT: Setting = { on: false, music: 0.35, nature: 0.4, mood: "calm" };

/**
 * Wisdawn's own music, in five moods: each a scale, a chord walk and a pace for the generated piano (always
 * different, never looping). Calm is the original.
 */
export const MOODS: Record<Mood, { name: string; line: string; scale: number[]; roots: number[]; gap: [number, number]; notes: [number, number]; step: [number, number]; octave: number }> = {
  calm: { name: "Calm", line: "Soft piano, slow and warm", scale: [0, 2, 4, 7, 9], roots: [57, 53, 60, 55], gap: [7000, 6000], notes: [2, 3], step: [0.7, 0.9], octave: 12 },
  focus: { name: "Focus", line: "Steady, sparse notes for deep work", scale: [0, 2, 4, 7, 9], roots: [52, 52, 57, 55], gap: [9000, 4000], notes: [1, 2], step: [1.2, 0.6], octave: 12 },
  dawn: { name: "Dawn", line: "Bright and hopeful, for mornings", scale: [0, 2, 4, 5, 7, 9, 11], roots: [60, 65, 67, 64], gap: [5000, 4000], notes: [3, 3], step: [0.45, 0.5], octave: 12 },
  night: { name: "Night", line: "Low, dreamy minor chords", scale: [0, 3, 5, 7, 10], roots: [50, 46, 53, 48], gap: [8000, 6000], notes: [2, 3], step: [0.9, 1.1], octave: 0 },
  joy: { name: "Joy", line: "Lively and light, for practice", scale: [0, 2, 4, 7, 9], roots: [60, 67, 69, 65], gap: [3600, 2400], notes: [3, 3], step: [0.3, 0.35], octave: 12 },
};

const listeners = new Set<() => void>();
let cache: string | null = null;
function read(): string {
  if (cache !== null) return cache;
  try {
    cache = localStorage.getItem(KEY) ?? JSON.stringify(DEFAULT);
  } catch {
    cache = JSON.stringify(DEFAULT);
  }
  return cache;
}
export function ambientSetting(): Setting {
  try {
    return { ...DEFAULT, ...(JSON.parse(read()) as Partial<Setting>) };
  } catch {
    return DEFAULT;
  }
}
export function setAmbient(patch: Partial<Setting>) {
  const next = { ...ambientSetting(), ...patch };
  cache = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, cache);
  } catch {}
  listeners.forEach((l) => l());
  engine.sync();
}
export function useAmbient() {
  const raw = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    read,
    () => JSON.stringify(DEFAULT),
  );
  try {
    return { ...DEFAULT, ...(JSON.parse(raw) as Partial<Setting>) };
  } catch {
    return DEFAULT;
  }
}

/* Engine ------------------------------------------------------------------ */

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

class Engine {
  ctx: AudioContext | null = null;
  musicBus: GainNode | null = null;
  natureBus: GainNode | null = null;
  reverb: ConvolverNode | null = null;
  timers: number[] = [];
  nature: { stop: () => void } | null = null;
  natureKey = "";
  observer: MutationObserver | null = null;
  chord = 0;
  meter: AnalyserNode | null = null;

  ensure() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    // On iPad the silent switch mutes Web Audio unless the page asks for "playback" audio (Safari 16.4+).
    try {
      const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
      if (session) session.type = "playback";
    } catch {}
    const ctx = new Ctx();
    this.ctx = ctx;
    const master = ctx.createDynamicsCompressor();
    // A meter on the output: the Control Center's bars move with the real sound, so "playing" is never a guess.
    this.meter = ctx.createAnalyser();
    this.meter.fftSize = 512;
    master.connect(this.meter);
    master.connect(ctx.destination);
    try {
      if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: "Calm music", artist: "Wisdawn" });
    } catch {}
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(3.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    this.reverb.connect(wet).connect(master);
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0;
    this.musicBus.connect(master);
    this.musicBus.connect(this.reverb);
    this.natureBus = ctx.createGain();
    this.natureBus.gain.value = 0;
    this.natureBus.connect(master);
    return ctx;
  }

  impulse(seconds: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c += 1) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
    }
    return buf;
  }

  noise(seconds = 2) {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // brown-ish noise, softer than white
      d[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    return src;
  }

  /**
   * Very soft piano: a short phrase of two to four notes, then a long rest of seven to
   * thirteen seconds, now and then a low note underneath. It never repeats a tune; it
   * just keeps the room calm.
   */
  startMusic() {
    const ctx = this.ctx!;
    let timer = 0;
    const phrase = () => {
      // The mood is read at every phrase, so changing it in the Control Center is heard within seconds.
      const m = MOODS[ambientSetting().mood ?? "calm"] ?? MOODS.calm;
      const scale = m.scale;
      const root = m.roots[this.chord % m.roots.length];
      this.chord += 1;
      const t = ctx.currentTime + 0.1;
      const notes = m.notes[0] + Math.floor(Math.random() * m.notes[1]);
      let when = t;
      let step = Math.floor(Math.random() * scale.length);
      for (let k = 0; k < notes; k += 1) {
        step = Math.max(0, Math.min(scale.length * 2 - 1, step + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 2))));
        const note = root + m.octave + scale[step % scale.length] + (step >= scale.length ? 12 : 0);
        this.piano(midi(note), when, 0.16 - k * 0.015);
        when += m.step[0] + Math.random() * m.step[1];
      }
      if (Math.random() < 0.7) this.piano(midi(root - 12), t, 0.09);
      // a warm pad holds the chord until the next phrase, so the music never drops to silence
      const hold = (m.gap[0] + m.gap[1] * 0.5) / 1000 + 1.5;
      [0, scale[2] ?? 4, 7].forEach((iv) => this.pad(midi(root + iv), t, hold));
      timer = window.setTimeout(phrase, (m.gap[0] + Math.random() * m.gap[1]) * 0.55);
      this.timers = [timer];
    };
    timer = window.setTimeout(phrase, 60);
    this.timers = [timer];
  }

  /** A soft, slow pad note: two detuned voices through a dark filter, fading in and out. */
  pad(freq: number, when: number, hold: number) {
    const ctx = this.ctx!;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(0.022, when + 1.6);
    g.gain.setValueAtTime(0.022, when + Math.max(1.7, hold - 1.4));
    g.gain.linearRampToValueAtTime(0, when + hold + 1.2);
    f.connect(g).connect(this.musicBus!);
    [-4, 4].forEach((d) => {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = freq;
      o.detune.value = d;
      o.connect(f);
      o.start(when);
      o.stop(when + hold + 1.4);
    });
  }

  /** The output level right now, 0..1 (for the moving bars). */
  level() {
    if (!this.meter || !this.ctx || this.ctx.state !== "running") return 0;
    const buf = new Float32Array(this.meter.fftSize);
    this.meter.getFloatTimeDomainData(buf);
    let sum = 0;
    for (const v of buf) sum += v * v;
    return Math.min(1, Math.sqrt(sum / buf.length) * 8);
  }

  /** A warm piano-like note: a soft hammer, partials that fade high to low, a long gentle tail. */
  piano(freq: number, when: number, peak: number) {
    const ctx = this.ctx!;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(2600, when);
    f.frequency.exponentialRampToValueAtTime(700, when + 2.5);
    f.connect(this.musicBus!);
    [1, 2, 3, 4, 5].forEach((h, i) => {
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = freq * h * (1 + 0.0004 * h * h);
      o.detune.value = (Math.random() - 0.5) * 3;
      const g = ctx.createGain();
      const amp = peak * [1, 0.42, 0.2, 0.09, 0.04][i];
      const decay = 4.2 - i * 0.7;
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(amp, when + 0.008);
      g.gain.exponentialRampToValueAtTime(amp * 0.35, when + 0.4);
      g.gain.exponentialRampToValueAtTime(0.00001, when + decay);
      o.connect(g).connect(f);
      o.start(when);
      o.stop(when + decay + 0.1);
    });
  }

  /** Nature that matches the sky outside the window. */
  startNature(phase: string, weather: string) {
    const ctx = this.ctx!;
    const nodes: AudioScheduledSourceNode[] = [];
    const timers: number[] = [];
    const out = ctx.createGain();
    out.gain.value = 1;
    out.connect(this.natureBus!);

    const bed = (type: BiquadFilterType, freq: number, q: number, gain: number, wobble = 0) => {
      const src = this.noise(4);
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = gain;
      if (wobble) {
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.07;
        const lg = ctx.createGain();
        lg.gain.value = gain * wobble;
        lfo.connect(lg).connect(g.gain);
        lfo.start();
        nodes.push(lfo);
      }
      src.connect(f).connect(g).connect(out);
      src.start();
      nodes.push(src);
    };

    if (weather === "rain" || weather === "storm") {
      bed("lowpass", 2200, 0.4, weather === "storm" ? 0.5 : 0.36);
      bed("highpass", 3200, 0.3, 0.07);
      timers.push(
        window.setInterval(() => {
          const t = ctx.currentTime;
          const o = ctx.createOscillator();
          o.frequency.setValueAtTime(1800 + Math.random() * 2600, t);
          o.frequency.exponentialRampToValueAtTime(400, t + 0.05);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.02, t);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
          o.connect(g).connect(out);
          o.start(t);
          o.stop(t + 0.07);
        }, 140),
      );
    }
    if (weather === "storm") {
      const thunder = () => {
        const t = ctx.currentTime;
        const src = this.noise(5);
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = 160;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.9, t + 0.25);
        g.gain.exponentialRampToValueAtTime(0.001, t + 4.5);
        src.connect(f).connect(g).connect(out);
        src.start(t);
        src.stop(t + 5);
      };
      timers.push(window.setInterval(thunder, 17000));
      window.setTimeout(thunder, 2500);
    }
    if (weather === "snow" || weather === "fog") bed("bandpass", 420, 0.7, 0.32, 0.6);
    if (weather === "cloudy" || phase === "evening") bed("bandpass", 600, 0.5, 0.16, 0.7);
    if (weather !== "rain" && weather !== "storm") {
      if (phase === "morning" || phase === "day") {
        const bird = () => {
          const t = ctx.currentTime;
          const base = 2400 + Math.random() * 1800;
          const notes = 2 + Math.floor(Math.random() * 4);
          for (let i = 0; i < notes; i += 1) {
            const s0 = t + i * (0.11 + Math.random() * 0.06);
            const o = ctx.createOscillator();
            o.type = "sine";
            o.frequency.setValueAtTime(base * (1 + Math.random() * 0.15), s0);
            o.frequency.exponentialRampToValueAtTime(base * (0.7 + Math.random() * 0.6), s0 + 0.09);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0, s0);
            g.gain.linearRampToValueAtTime(phase === "morning" ? 0.05 : 0.03, s0 + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0001, s0 + 0.1);
            const pan = ctx.createStereoPanner();
            pan.pan.value = Math.random() * 1.6 - 0.8;
            o.connect(g).connect(pan).connect(out);
            o.start(s0);
            o.stop(s0 + 0.12);
          }
        };
        timers.push(window.setInterval(() => Math.random() < (phase === "morning" ? 0.75 : 0.4) && bird(), 1700));
        bed("bandpass", 500, 0.4, 0.05, 0.5);
      }
      if (phase === "night") {
        const cricket = () => {
          const t = ctx.currentTime;
          for (let i = 0; i < 3; i += 1) {
            const s0 = t + i * 0.07;
            const o = ctx.createOscillator();
            o.frequency.value = 4400 + Math.random() * 200;
            const g = ctx.createGain();
            g.gain.setValueAtTime(0, s0);
            g.gain.linearRampToValueAtTime(0.012, s0 + 0.01);
            g.gain.linearRampToValueAtTime(0, s0 + 0.045);
            o.connect(g).connect(out);
            o.start(s0);
            o.stop(s0 + 0.05);
          }
        };
        timers.push(window.setInterval(cricket, 900));
      }
    }
    return {
      stop: () => {
        timers.forEach((id) => window.clearInterval(id));
        const t = ctx.currentTime;
        out.gain.setTargetAtTime(0, t, 0.6);
        window.setTimeout(() => {
          nodes.forEach((n) => {
            try {
              n.stop();
            } catch {}
          });
          out.disconnect();
        }, 3000);
      },
    };
  }

  /** Brings the sound in line with the setting and the current sky. */
  sync() {
    if (typeof window === "undefined") return;
    const s = ambientSetting();
    if (!s.on) {
      if (this.ctx && this.musicBus && this.natureBus) {
        const t = this.ctx.currentTime;
        this.musicBus.gain.setTargetAtTime(0, t, 0.5);
        this.natureBus.gain.setTargetAtTime(0, t, 0.5);
        window.setTimeout(() => {
          if (!ambientSetting().on) {
            void this.ctx?.suspend();
          }
        }, 2500);
      }
      return;
    }
    const ctx = this.ensure();
    if (!ctx) return;
    void ctx.resume();
    if (!this.timers.length) this.startMusic();
    const t = ctx.currentTime;
    this.musicBus!.gain.setTargetAtTime(s.music * 0.9, t, 0.8);
    this.natureBus!.gain.setTargetAtTime(s.nature, t, 0.8);
    const root = document.documentElement;
    const key = `${root.dataset.phase}-${root.dataset.weather}`;
    if (key !== this.natureKey) {
      this.nature?.stop();
      this.nature = this.startNature(root.dataset.phase ?? "night", root.dataset.weather ?? "clear");
      this.natureKey = key;
    }
    if (!this.observer) {
      this.observer = new MutationObserver(() => this.sync());
      this.observer.observe(root, { attributes: true, attributeFilter: ["data-phase", "data-weather"] });
    }
  }
}

const engine = new Engine();

/** How loud Wisdawn's music is right now, 0..1 (0 when nothing plays). */
export const ambientLevel = () => engine.level();

/** Mounted once: browsers only allow sound after a tap, so a saved "on" starts at the first one. */
export function AmbientEngine() {
  useEffect(() => {
    if (!ambientSetting().on) return;
    const start = () => engine.sync();
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, []);
  return null;
}

/** Bars that move with the music actually coming out of the speakers. */
export function LevelBars({ className, color = "var(--cc-on)" }: { className?: string; color?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    const bars = Array.from(ref.current?.children ?? []) as HTMLElement[];
    const tick = () => {
      const l = engine.level();
      bars.forEach((b, i) => {
        const wob = 0.55 + 0.45 * Math.sin(performance.now() / (180 + i * 70) + i);
        b.style.transform = `scaleY(${Math.max(0.12, Math.min(1, l * wob * 1.6))})`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <span ref={ref} className={cn("flex h-4 items-end gap-0.5", className)} aria-hidden>
      {[0, 1, 2, 3].map((k) => (
        <span key={k} className="h-full w-[3px] origin-bottom rounded-full transition-transform duration-75" style={{ background: color, transform: "scaleY(0.12)" }} />
      ))}
    </span>
  );
}

export function AmbientSwitch() {
  const s = useAmbient();
  return (
    <div className="grid gap-3">
      <Switch checked={s.on} onChange={(v) => setAmbient({ on: v })} label="Calm music and nature sounds" description="Soft music with sounds that follow the sky: birds, rain, wind, thunder and crickets" />
      {s.on ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {(["music", "nature"] as const).map((k) => (
            <label key={k} className="grid gap-1.5 text-small font-bold">
              {k === "music" ? "Music volume" : "Nature volume"}
              <input type="range" min={0} max={1} step={0.05} value={s[k]} onChange={(e) => setAmbient({ [k]: Number(e.target.value) })} className="accent-[var(--ink)]" />
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** Quick on/off in the top bar. */
export function AmbientButton({ className }: { className?: string }) {
  const s = useAmbient();
  return (
    <button
      type="button"
      onClick={() => setAmbient({ on: !s.on })}
      aria-pressed={s.on}
      aria-label={s.on ? "Turn off calm music" : "Play calm music"}
      title={s.on ? "Calm music on" : "Calm music"}
      className={cn("relative grid size-10 place-items-center rounded-full transition-colors hover:bg-subtle", s.on ? "text-ink" : "text-fg-2 hover:text-fg", className)}
    >
      <Headphones className="size-5" aria-hidden />
      {s.on ? <span className="absolute right-1.5 top-1.5 size-2 animate-pulse rounded-full bg-ok-strong" aria-hidden /> : null}
    </button>
  );
}

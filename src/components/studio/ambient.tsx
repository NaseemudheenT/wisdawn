"use client";

import { useEffect, useSyncExternalStore } from "react";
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
type Setting = { on: boolean; music: number; nature: number };
const DEFAULT: Setting = { on: false, music: 0.35, nature: 0.4 };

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

const PENTA = [0, 2, 4, 7, 9]; // major pentatonic
const ROOTS = [57, 53, 60, 55]; // A, F, C, G: a slow, warm progression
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
  element: HTMLAudioElement | null = null;

  ensure() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    // On iPad and iPhone the silent switch mutes Web Audio. Asking for "playback" audio (Safari 16.4+) and
    // playing the mix through an <audio> element keeps the music audible, lets it continue in the background and
    // gives it lock-screen controls.
    try {
      const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
      if (session) session.type = "playback";
    } catch {}
    const ctx = new Ctx();
    this.ctx = ctx;
    const master = ctx.createDynamicsCompressor();
    const isApple = /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent) && "ontouchend" in document;
    if (isApple && typeof ctx.createMediaStreamDestination === "function") {
      const out = ctx.createMediaStreamDestination();
      master.connect(out);
      const el = new Audio();
      el.setAttribute("playsinline", "");
      el.srcObject = out.stream;
      void el.play().catch(() => master.connect(ctx.destination));
      this.element = el;
    } else master.connect(ctx.destination);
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
      const root = ROOTS[this.chord % ROOTS.length];
      this.chord += 1;
      const t = ctx.currentTime + 0.1;
      const notes = 2 + Math.floor(Math.random() * 3);
      let when = t;
      let step = Math.floor(Math.random() * PENTA.length);
      for (let k = 0; k < notes; k += 1) {
        step = Math.max(0, Math.min(PENTA.length * 2 - 1, step + (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 2))));
        const note = root + 12 + PENTA[step % PENTA.length] + (step >= PENTA.length ? 12 : 0);
        this.piano(midi(note), when, 0.05 - k * 0.006);
        when += 0.7 + Math.random() * 0.9;
      }
      if (Math.random() < 0.55) this.piano(midi(root - 12), t, 0.035);
      timer = window.setTimeout(phrase, 7000 + Math.random() * 6000);
      this.timers = [timer];
    };
    timer = window.setTimeout(phrase, 600);
    this.timers = [timer];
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
            this.element?.pause();
          }
        }, 2500);
      }
      return;
    }
    const ctx = this.ensure();
    if (!ctx) return;
    void ctx.resume();
    if (this.element?.paused) void this.element.play().catch(() => {});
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

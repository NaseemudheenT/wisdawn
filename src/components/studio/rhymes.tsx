"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Play, Square, Turtle, Volume2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { rhymes, type Rhyme } from "@/data/rhymes";
import { speak } from "@/lib/speech";
import { setAmbient } from "@/components/studio/ambient";

/** A soft music-box piano note. */
function note(ctx: AudioContext, midi: number, at: number, len: number, gain = 0.07) {
  const f = 440 * 2 ** ((midi - 69) / 12);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.5, len * 1.6));
  g.connect(ctx.destination);
  for (const [mult, type, level] of [
    [1, "triangle", 1],
    [2, "sine", 0.25],
    [3, "sine", 0.08],
  ] as const) {
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = type;
    o.frequency.value = f * mult;
    og.gain.value = level;
    o.connect(og).connect(g);
    o.start(at);
    o.stop(at + Math.max(0.6, len * 1.7));
  }
}

/** A picture for each rhyme. Gentle motion only. */
function Scene({ kind, playing }: { kind: Rhyme["scene"]; playing: boolean }) {
  return (
    <svg viewBox="0 0 320 180" className={cn("rhyme-scene block h-full w-full", playing && "is-playing")} aria-hidden>
      {kind === "star" ? (
        <>
          <rect width="320" height="180" fill="#0c1446" />
          {[[30, 30], [70, 60], [120, 24], [250, 40], [290, 80], [200, 22], [40, 120], [280, 140], [90, 150], [230, 110]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 ? 1.4 : 2} fill="#fff" className="rh-twinkle" style={{ animationDelay: `${i * 0.37}s` }} />
          ))}
          <g className="rh-bigstar" style={{ transformOrigin: "160px 86px" }}>
            <path d="M160 46 L171 75 L202 76 L177 95 L186 125 L160 107 L134 125 L143 95 L118 76 L149 75 Z" fill="#ffd34d" stroke="#fff3c0" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="152" cy="88" r="2.6" fill="#5a3b00" />
            <circle cx="168" cy="88" r="2.6" fill="#5a3b00" />
            <path d="M152 98 Q160 104 168 98" stroke="#5a3b00" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
          <path d="M0 160 Q80 140 160 158 T320 150 V180 H0 Z" fill="#141f5c" />
        </>
      ) : kind === "boat" ? (
        <>
          <rect width="320" height="180" fill="#bfe6ff" />
          <circle cx="262" cy="40" r="20" fill="#ffd34d" />
          <path d="M0 110 Q40 96 80 110 T160 108 T240 110 T320 106 V180 H0 Z" fill="#7cc6a1" />
          <rect y="118" width="320" height="62" fill="#3a8fd0" />
          <g className="rh-bob" style={{ transformOrigin: "160px 128px" }}>
            <path d="M118 120 H202 L190 140 H130 Z" fill="#c96a32" />
            <rect x="152" y="104" width="16" height="16" rx="8" fill="#ffd9b8" />
            <rect x="150" y="116" width="20" height="10" rx="3" fill="#3552f0" />
            <path d="M136 112 L184 132 M184 112 L136 132" stroke="#7a4220" strokeWidth="3" strokeLinecap="round" />
          </g>
          {[30, 90, 220, 280].map((x, i) => (
            <path key={x} d={`M${x} 150 q8 -5 16 0`} stroke="#d8f1ff" strokeWidth="2" fill="none" className="rh-wave" style={{ animationDelay: `${i * 0.5}s` }} />
          ))}
        </>
      ) : kind === "bridge" ? (
        <>
          <rect width="320" height="180" fill="#cfe4ff" />
          <rect y="128" width="320" height="52" fill="#4f86c6" />
          <rect x="70" y="52" width="34" height="96" fill="#8a94b8" />
          <rect x="216" y="52" width="34" height="96" fill="#8a94b8" />
          <path d="M66 54 L87 26 L108 54 Z M212 54 L233 26 L254 54 Z" fill="#6e789c" />
          <rect x="104" y="66" width="112" height="7" fill="#6e789c" />
          <rect x="0" y="118" width="320" height="10" fill="#6e789c" />
          <path d="M0 118 Q35 92 70 100 M250 100 Q285 92 320 118" stroke="#6e789c" strokeWidth="3" fill="none" />
          <g className="rh-stone">
            <rect x="150" y="104" width="14" height="10" rx="2" fill="#b0884f" />
          </g>
          <g className="rh-bob" style={{ transformOrigin: "60px 150px" }}>
            <path d="M30 146 H92 L84 158 H38 Z" fill="#e2483d" />
          </g>
        </>
      ) : (
        <>
          <rect width="320" height="180" fill="#d9f2ff" />
          <path d="M0 120 Q80 100 160 116 T320 112 V180 H0 Z" fill="#7bc86c" />
          <g className="rh-bob" style={{ transformOrigin: "140px 120px" }}>
            {[[112, 104], [130, 94], [150, 94], [168, 104], [140, 112], [122, 114], [158, 114]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="16" fill="#2b2f3a" />
            ))}
            <ellipse cx="96" cy="100" rx="12" ry="14" fill="#2b2f3a" />
            <circle cx="92" cy="98" r="2.2" fill="#fff" />
            <rect x="118" y="124" width="6" height="18" fill="#2b2f3a" />
            <rect x="152" y="124" width="6" height="18" fill="#2b2f3a" />
          </g>
          {[214, 246, 278].map((x) => (
            <g key={x}>
              <path d={`M${x - 14} 150 Q${x - 16} 122 ${x} 120 Q${x + 16} 122 ${x + 14} 150 Z`} fill="#e9dcc0" stroke="#b39b6a" strokeWidth="2" />
              <path d={`M${x - 6} 122 L${x} 114 L${x + 6} 122`} stroke="#b39b6a" strokeWidth="2" fill="none" />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

export function Rhymes() {
  const [open, setOpen] = useState<Rhyme | null>(null);
  const [pos, setPos] = useState<[number, number] | null>(null);
  const [slow, setSlow] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const timers = useRef<number[]>([]);
  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    void ctx.current?.close();
    ctx.current = null;
    setPos(null);
  };
  useEffect(() => stop, []);
  const play = (r: Rhyme) => {
    stop();
    setAmbient({ on: false });
    const c = new AudioContext();
    ctx.current = c;
    const beat = 60 / (r.tempo * (slow ? 0.75 : 1));
    let t = 0.25;
    r.lines.forEach((ln, li) =>
      ln.forEach((syl, si) => {
        note(c, syl.n, c.currentTime + t, syl.d * beat);
        timers.current.push(window.setTimeout(() => setPos([li, si]), t * 1000));
        t += syl.d * beat;
      }),
    );
    timers.current.push(window.setTimeout(() => setPos(null), (t + 0.6) * 1000));
  };
  if (!open)
    return (
      <ul className="grid gap-4 sm:grid-cols-2">
        {rhymes.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => setOpen(r)} className="glass group block w-full overflow-hidden rounded-3xl text-left">
              <span className="block aspect-[16/9] overflow-hidden">
                <Scene kind={r.scene} playing={false} />
              </span>
              <span className="flex items-center gap-3 p-4">
                <span className="grid size-10 place-items-center rounded-full bg-brand text-white transition-transform group-hover:scale-110">
                  <Play className="ml-0.5 size-5" aria-hidden />
                </span>
                <span className="font-display text-h3 font-[700]">{r.title}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    );
  return (
    <div className="grid gap-5">
      <button type="button" onClick={() => { stop(); setOpen(null); }} className="inline-flex items-center gap-2 justify-self-start font-bold text-fg-2 hover:text-fg">
        <ArrowLeft className="size-4" aria-hidden /> All rhymes
      </button>
      <div className="glass overflow-hidden rounded-[28px]">
        <div className="aspect-[16/9] max-h-[46vh] w-full overflow-hidden">
          <Scene kind={open.scene} playing={pos !== null} />
        </div>
        <div className="grid gap-4 p-6">
          <h2 className="font-display text-h2 font-[700]">{open.title}</h2>
          <div className="grid gap-1.5 font-display text-[clamp(1.2rem,2.4vw,1.7rem)] font-[600] leading-snug" aria-live="off">
            {open.lines.map((ln, li) => (
              <p key={li} className={cn("transition-opacity", pos && pos[0] !== li ? "opacity-45" : "opacity-100")}>
                {ln.map((s, si) => {
                  const on = pos && pos[0] === li && pos[1] === si;
                  const sung = pos && (li < pos[0] || (li === pos[0] && si < pos[1]));
                  return (
                    <span key={si} className={cn("rounded-md transition-colors", on ? "bg-[#ffd34d] text-[#2b1a00]" : sung ? "text-ink" : "")}>
                      {s.t}
                      {s.space ? " " : ""}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {pos === null ? (
              <button type="button" onClick={() => play(open)} className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-bold text-white">
                <Play className="size-5" aria-hidden /> Sing along
              </button>
            ) : (
              <button type="button" onClick={stop} className="inline-flex h-12 items-center gap-2 rounded-xl bg-bad px-6 font-bold text-white">
                <Square className="size-4" aria-hidden /> Stop
              </button>
            )}
            <button type="button" aria-pressed={slow} onClick={() => setSlow(!slow)} className={cn("inline-flex h-12 items-center gap-2 rounded-xl border-2 px-4 font-bold", slow ? "border-ink bg-ink-soft" : "border-line")}>
              <Turtle className="size-5" aria-hidden /> Slower
            </button>
            <button type="button" onClick={() => speak(open.lines.map((l) => l.map((s) => s.t + (s.space ? " " : "")).join("")).join(" "), { rate: 0.8 })} className="inline-flex h-12 items-center gap-2 rounded-xl border-2 border-line px-4 font-bold">
              <Volume2 className="size-5" aria-hidden /> Read the words
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

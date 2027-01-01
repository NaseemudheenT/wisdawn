"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { WisOrb, type OrbState } from "@/components/wis/orb";

export type BuddyMood = "idle" | "thinking" | "speaking" | "listening" | "celebrating";

/** Sparkles around the orb: fixed places (percent of the sparkle layer), sizes and timings. */
const SPARKS = [
  { x: 8, y: 30, s: 9, d: 4.2, delay: 0 },
  { x: 86, y: 18, s: 7, d: 3.6, delay: 0.8 },
  { x: 92, y: 62, s: 10, d: 4.8, delay: 1.6 },
  { x: 14, y: 78, s: 7, d: 3.9, delay: 2.2 },
  { x: 50, y: 2, s: 6, d: 4.4, delay: 1.1 },
  { x: 70, y: 90, s: 8, d: 5.1, delay: 2.9 },
  { x: 30, y: 8, s: 5, d: 3.4, delay: 3.3 },
  { x: 2, y: 54, s: 6, d: 4.6, delay: 0.4 },
];
const CONFETTI = ["#F5C451", "#FDE68A", "#60A5FA", "#A78BFA", "#22D3EE", "#FFFFFF", "#818CF8"];

/**
 * The WIS orb in the buddy widget: Wisdawn's original living sphere of light (no face), with a halo, sparkles, a
 * squash when tapped and confetti when celebrating. Moods map to the orb's own states.
 */
export function BuddyOrb({
  size,
  mood = "idle",
  happy = false,
  tap = 0,
  sparkles = true,
  className,
}: {
  size: number;
  mood?: BuddyMood;
  happy?: boolean;
  tap?: number;
  sparkles?: boolean;
  /** Kept for callers from the earlier face design; the orb has no eyes now. */
  follow?: boolean;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const confetti = useRef<HTMLDivElement>(null);
  const level = useRef(0);

  // Squash and stretch on a tap.
  useEffect(() => {
    const el = root.current;
    if (!tap || !el) return;
    el.classList.remove("is-tap");
    void el.offsetWidth;
    el.classList.add("is-tap");
    const t = window.setTimeout(() => el.classList.remove("is-tap"), 540);
    return () => window.clearTimeout(t);
  }, [tap]);

  // Speaking: feed the orb a voice-like rhythm.
  useEffect(() => {
    if (mood !== "speaking") return;
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = (now - t0) / 1000;
      level.current = Math.abs(Math.sin(t * 9) * 0.55 + Math.sin(t * 13.7) * 0.3 + Math.sin(t * 4.1) * 0.35) / 1.2;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [mood]);

  // Celebrating: a burst of confetti (gold, blue, violet and white).
  useEffect(() => {
    const box = confetti.current;
    if (mood !== "celebrating" || !box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const burst = () => {
      for (let i = 0; i < 30; i++) {
        const b = document.createElement("span");
        const a = (i / 30) * Math.PI * 2 + Math.random() * 0.4;
        const dist = size * (0.75 + Math.random() * 0.75);
        b.className = `wb-bit${i % 3 === 0 ? " is-dot" : ""}`;
        b.style.setProperty("--x", `${Math.cos(a) * dist}px`);
        b.style.setProperty("--y", `${Math.sin(a) * dist + size * 0.35}px`);
        b.style.setProperty("--r", `${Math.round(Math.random() * 720 - 360)}deg`);
        b.style.setProperty("--c", CONFETTI[i % CONFETTI.length]);
        b.style.setProperty("--delay", `${Math.round(Math.random() * 120)}ms`);
        box.appendChild(b);
        window.setTimeout(() => b.remove(), 1700);
      }
    };
    burst();
    const again = window.setInterval(burst, 2600);
    return () => window.clearInterval(again);
  }, [mood, size]);

  const state: OrbState = mood === "thinking" ? "thinking" : mood === "speaking" ? "speaking" : mood === "listening" ? "listening" : mood === "celebrating" ? "celebrating" : "idle";
  return (
    <div ref={root} className={`wb-orb${className ? ` ${className}` : ""}`} data-mood={mood} data-happy={happy ? "1" : "0"} style={{ "--wb-size": `${size}px` } as CSSProperties} aria-hidden>
      <div className="wb-orb-float">
        <div className="wb-halo" />
        {sparkles ? (
          <div className="wb-sparkles">
            {SPARKS.map((s, i) => (
              <span key={i} className="wb-spark" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, "--d": `${s.d}s`, "--delay": `${s.delay}s` } as CSSProperties}>
                <svg viewBox="0 0 10 10">
                  <path d="M5 0 L6 4 L10 5 L6 6 L5 10 L4 6 L0 5 L4 4 Z" fill="currentColor" />
                </svg>
              </span>
            ))}
          </div>
        ) : null}
        <div className="wb-orb-body grid place-items-center">
          <WisOrb state={state} size={size} level={level} />
        </div>
      </div>
      <div ref={confetti} className="wb-confetti" />
    </div>
  );
}

/** Sound-wave bars that move with a voice-like rhythm while WIS speaks. */
export function VoiceBars({ count = 7 }: { count?: number }) {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bars = Array.from(el.children) as HTMLElement[];
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = (now - t0) / 1000;
      bars.forEach((b, i) => {
        const h = Math.abs(Math.sin(t * (6 + i * 0.9) + i) * 0.6 + Math.sin(t * 11.3 + i * 2.1) * 0.4);
        b.style.setProperty("--h", (h * 0.82).toFixed(3));
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <span ref={box} className="wb-bars" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} style={{ "--h": 0.3 } as CSSProperties} />
      ))}
    </span>
  );
}

/** Three dots that bounce in the aurora colours while WIS thinks. */
export function ThinkingDots() {
  return (
    <span className="wb-dots" aria-hidden>
      <span />
      <span />
      <span />
    </span>
  );
}

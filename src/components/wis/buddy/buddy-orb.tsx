"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";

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
 * The WIS orb: an aurora sphere with a light core, a glossy highlight, a halo, sparkles and a simple face.
 * It blinks every 3 to 4 seconds, its eyes lean towards the pointer, it smiles wider when `happy`, squashes when
 * tapped (`tap` changes), and each mood has its own movement. Built from SVG and CSS; Reduce motion holds it still.
 */
export function BuddyOrb({
  size,
  mood = "idle",
  happy = false,
  tap = 0,
  sparkles = true,
  follow = true,
  className,
}: {
  size: number;
  mood?: BuddyMood;
  happy?: boolean;
  tap?: number;
  sparkles?: boolean;
  follow?: boolean;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const look = useRef<SVGGElement>(null);
  const confetti = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (n: string) => `wb${uid}${n}`;

  // Blinking, every 3 to 4 seconds (sometimes twice).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let t = 0;
    const blink = () => {
      el.dataset.blink = "1";
      window.setTimeout(() => (el.dataset.blink = "0"), 130);
      if (Math.random() < 0.2) window.setTimeout(() => ((el.dataset.blink = "1"), window.setTimeout(() => (el.dataset.blink = "0"), 120)), 300);
      t = window.setTimeout(blink, 3000 + Math.random() * 1000);
    };
    t = window.setTimeout(blink, 1200 + Math.random() * 1500);
    return () => window.clearTimeout(t);
  }, []);

  // The eyes follow the pointer a little.
  useEffect(() => {
    if (!follow || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      const el = root.current;
      const g = look.current;
      if (!el || !g) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 320);
      g.style.transform = `translate(${((dx / d) * 4.5 * k).toFixed(2)}px, ${((dy / d) * 3.5 * k).toFixed(2)}px)`;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [follow]);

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

  // Speaking: the body follows a voice-like rhythm.
  useEffect(() => {
    const el = root.current;
    if (mood !== "speaking" || !el) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = (now - t0) / 1000;
      const v = Math.abs(Math.sin(t * 9) * 0.55 + Math.sin(t * 13.7) * 0.3 + Math.sin(t * 4.1) * 0.35) / 1.2;
      el.style.setProperty("--wb-voice", v.toFixed(3));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      el.style.removeProperty("--wb-voice");
    };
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
        <div className="wb-orb-body">
          <svg className="wb-svg" viewBox="0 0 200 200">
            <defs>
              <radialGradient id={id("sphere")} cx="38%" cy="32%" r="78%">
                <stop offset="0%" stopColor="#DBE4FF" />
                <stop offset="16%" stopColor="#A5B4FC" />
                <stop offset="42%" stopColor="#6366F1" />
                <stop offset="70%" stopColor="#4338CA" />
                <stop offset="100%" stopColor="#1E1B4B" />
              </radialGradient>
              <radialGradient id={id("core")}>
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="38%" stopColor="#E0E7FF" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#A5B4FC" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={id("gloss")}>
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={id("shade")} cx="50%" cy="42%" r="60%">
                <stop offset="62%" stopColor="#0A0828" stopOpacity="0" />
                <stop offset="100%" stopColor="#0A0828" stopOpacity="0.55" />
              </radialGradient>
              <linearGradient id={id("ring")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="55%" stopColor="#A78BFA" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
              <filter id={id("soft")} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
              <filter id={id("glow")} x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="1.6" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <clipPath id={id("clip")}>
                <circle cx="100" cy="100" r="66" />
              </clipPath>
            </defs>
            <circle cx="100" cy="100" r="66" fill={`url(#${id("sphere")})`} />
            <g clipPath={`url(#${id("clip")})`}>
              <g className="wb-swirl" filter={`url(#${id("soft")})`}>
                <ellipse cx="72" cy="82" rx="48" ry="20" fill="#38BDF8" opacity="0.55" transform="rotate(-24 72 82)" />
                <ellipse cx="132" cy="118" rx="46" ry="19" fill="#A78BFA" opacity="0.62" transform="rotate(32 132 118)" />
                <ellipse cx="100" cy="152" rx="42" ry="15" fill="#22D3EE" opacity="0.32" />
                <ellipse cx="120" cy="58" rx="26" ry="12" fill="#818CF8" opacity="0.5" />
              </g>
              {/* a second, slower nebula turning the other way, for depth inside the sphere */}
              <g className="wb-swirl2" filter={`url(#${id("soft")})`}>
                <ellipse cx="86" cy="128" rx="34" ry="12" fill="#60A5FA" opacity="0.38" transform="rotate(18 86 128)" />
                <ellipse cx="128" cy="80" rx="30" ry="11" fill="#C4B5FD" opacity="0.42" transform="rotate(-28 128 80)" />
              </g>
              <circle className="wb-core" cx="100" cy="104" r="34" fill={`url(#${id("core")})`} />
              <circle cx="100" cy="100" r="66" fill={`url(#${id("shade")})`} />
            </g>
            {/* fresnel glow: the edge of the sphere catches the most light */}
            <circle cx="100" cy="100" r="64.5" fill="none" stroke="#E0E7FF" strokeOpacity="0.22" strokeWidth="4" filter={`url(#${id("glow")})`} />
            <circle cx="100" cy="100" r="66" fill="none" stroke="#C7D2FE" strokeOpacity="0.45" strokeWidth="1.2" />
            <ellipse cx="76" cy="64" rx="28" ry="15" fill={`url(#${id("gloss")})`} transform="rotate(-32 76 64)" />
            {size >= 90 ? (
              <g className="wb-orbit">
                <ellipse cx="100" cy="100" rx="94" ry="26" fill="none" stroke={`url(#${id("ring")})`} strokeOpacity="0.45" strokeWidth="1.2" transform="rotate(-16 100 100)" />
                <g transform="rotate(-16 100 100)">
                  <circle r="3.2" fill="#E0E7FF" filter={`url(#${id("glow")})`}>
                    <animateMotion dur="7s" repeatCount="indefinite" path="M194 100 A94 26 0 1 1 6 100 A94 26 0 1 1 194 100" />
                  </circle>
                  <circle r="2.2" fill="#A5F3FC" filter={`url(#${id("glow")})`}>
                    <animateMotion dur="7s" begin="-3.5s" repeatCount="indefinite" path="M194 100 A94 26 0 1 1 6 100 A94 26 0 1 1 194 100" />
                  </circle>
                </g>
              </g>
            ) : null}
            <circle className="wb-ring" cx="100" cy="100" r="84" fill="none" stroke={`url(#${id("ring")})`} strokeWidth="3" strokeLinecap="round" strokeDasharray="70 458" />
            <g ref={look} style={{ transition: "transform 220ms cubic-bezier(0.22,1,0.36,1)" }}>
              <g className="wb-face" filter={`url(#${id("glow")})`}>
                <rect className="wb-eye" x="80" y="86" width="12" height="20" rx="6" fill="#F8FAFF" />
                <rect className="wb-eye" x="108" y="86" width="12" height="20" rx="6" fill="#F8FAFF" />
                <path className="wb-smile" d="M90 120 Q100 128 110 120" fill="none" stroke="#F8FAFF" strokeWidth="3.6" strokeLinecap="round" />
              </g>
            </g>
          </svg>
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

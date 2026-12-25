"use client";

import { useId } from "react";
import type { FestivalArt as Kind } from "@/data/festivals";

/**
 * Original illustrations for festival greetings (Wisdawn's own artwork, drawn in code, no photos from other sites):
 * a lit tree with gifts, fireworks over a city, crescent and lanterns over domes, diyas and rangoli, bursts of Holi
 * colour, red lanterns, a pookalam flower carpet, pumpkins, eggs, autumn leaves and more. Animations are gentle and
 * stop when the device asks for reduced motion.
 */
export function FestivalArt({ kind, className }: { kind: Kind; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 320 200" className={className} aria-hidden preserveAspectRatio="xMaxYMid meet">
      <defs>
        <radialGradient id={`${id}glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff6c8" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffd66b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="1" stopColor="#d99a1e" />
        </linearGradient>
      </defs>
      <Scene kind={kind} id={id} />
    </svg>
  );
}

function Sparkles({ n = 14, color = "#fff", seed = 1 }: { n?: number; color?: string; seed?: number }) {
  return (
    <g fill={color} className="fest-twinkle">
      {Array.from({ length: n }, (_, i) => {
        const x = (i * 73 * seed + 19) % 320;
        const y = (i * 41 * seed + 11) % 120;
        const r = 0.8 + ((i * 7) % 5) * 0.35;
        return <circle key={i} cx={x} cy={y} r={r} style={{ animationDelay: `${(i % 7) * 0.4}s` }} />;
      })}
    </g>
  );
}

function Burst({ x, y, r, color, delay = 0 }: { x: number; y: number; r: number; color: string; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} className="fest-burst" style={{ animationDelay: `${delay}s` }}>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * r * 0.25} y1={Math.sin(a) * r * 0.25} x2={Math.cos(a) * r} y2={Math.sin(a) * r} stroke={color} strokeWidth="2.2" strokeLinecap="round" />;
      })}
      <circle r={r * 0.14} fill="#fff" />
    </g>
  );
}

function Lantern({ x, y, s = 1, color = "#e8342c", delay = 0 }: { x: number; y: number; s?: number; color?: string; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className="fest-sway" style={{ animationDelay: `${delay}s` }}>
      <line x1="0" y1="-40" x2="0" y2="-14" stroke="#3a2a12" strokeWidth="1.2" />
      <circle r="26" cy="6" fill="#ffcf6b" opacity="0.25" />
      <rect x="-9" y="-16" width="18" height="5" rx="2" fill="#f2b33a" />
      <ellipse cx="0" cy="6" rx="18" ry="20" fill={color} />
      <path d="M-10 -11 Q-16 6 -10 24 M0 -14 V26 M10 -11 Q16 6 10 24" stroke="rgb(0 0 0 / 0.18)" strokeWidth="1.4" fill="none" />
      <rect x="-9" y="23" width="18" height="5" rx="2" fill="#f2b33a" />
      <path d="M-4 28 L-5 40 M0 28 V42 M4 28 L5 40" stroke="#f2b33a" strokeWidth="1.4" />
    </g>
  );
}

function Diya({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cy="-12" r="22" fill="#ffd36b" opacity="0.28" />
      <path d="M0 -26 C6 -18 6 -12 0 -8 C-6 -12 -6 -18 0 -26 Z" fill="#ffcf3f" className="fest-flame" style={{ animationDelay: `${delay}s` }} />
      <path d="M0 -20 C3 -15 3 -12 0 -10 C-3 -12 -3 -15 0 -20 Z" fill="#fff4c0" />
      <path d="M-22 -6 C-18 8 18 8 22 -6 Z" fill="#c4572a" />
      <path d="M-22 -6 C-12 -2 12 -2 22 -6" stroke="#ffb35e" strokeWidth="2" fill="none" />
      <circle cx="-8" cy="0" r="1.6" fill="#ffd36b" />
      <circle cx="0" cy="2" r="1.6" fill="#ffd36b" />
      <circle cx="8" cy="0" r="1.6" fill="#ffd36b" />
    </g>
  );
}

function Scene({ kind, id }: { kind: Kind; id: string }) {
  switch (kind) {
    case "christmas":
      return (
        <g>
          <Sparkles n={26} />
          <g transform="translate(232 20)">
            <circle cx="0" cy="0" r="24" fill={`url(#${id}glow)`} />
            <path d="M0 -9 L2.6 -2.8 L9 -2.8 L3.8 1.2 L5.8 7.6 L0 3.6 L-5.8 7.6 L-3.8 1.2 L-9 -2.8 L-2.6 -2.8 Z" fill="#ffd84d" />
          </g>
          {[
            [232, 34, 30, 40],
            [232, 62, 44, 46],
            [232, 94, 58, 54],
          ].map(([x, y, w, h], i) => (
            <path key={i} d={`M${x} ${y} L${x + w} ${y + h} Q${x} ${y + h + 8} ${x - w} ${y + h} Z`} fill={["#1f8a52", "#18794a", "#136a40"][i]} />
          ))}
          <rect x="224" y="154" width="16" height="16" rx="2" fill="#7a4a24" />
          {[
            [214, 70, "#ff5a4f"], [246, 78, "#ffd84d"], [206, 104, "#5ab0ff"], [254, 110, "#ff5a4f"], [228, 96, "#ffd84d"], [196, 138, "#ffd84d"], [232, 132, "#ff8ad0"], [268, 140, "#5ab0ff"], [218, 122, "#fff"],
          ].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r="3.6" fill={c as string} className="fest-twinkle" style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
          <path d="M196 92 Q232 104 266 92 M184 126 Q232 140 280 124" stroke="#ffe7a1" strokeWidth="1.6" fill="none" opacity="0.8" />
          {[
            [170, 158, 30, 24, "#e2403a", "#ffd84d"],
            [276, 152, 34, 30, "#2f6fe0", "#ffffff"],
            [150, 166, 22, 18, "#ffd84d", "#e2403a"],
          ].map(([x, y, w, h, c, r], i) => (
            <g key={i}>
              <rect x={x as number} y={y as number} width={w as number} height={h as number} rx="2" fill={c as string} />
              <rect x={(x as number) + (w as number) / 2 - 2.5} y={y as number} width="5" height={h as number} fill={r as string} />
              <rect x={x as number} y={(y as number) + (h as number) / 2 - 2.5} width={w as number} height="5" fill={r as string} opacity="0.9" />
            </g>
          ))}
          <path d="M0 176 Q80 164 160 174 T320 170 V200 H0 Z" fill="#eef6ff" />
          <path d="M0 186 Q90 176 180 186 T320 182 V200 H0 Z" fill="#ffffff" />
        </g>
      );
    case "new-year":
      return (
        <g>
          <Sparkles n={30} />
          <Burst x={210} y={56} r={34} color="#ffd84d" />
          <Burst x={270} y={92} r={26} color="#7cc4ff" delay={0.7} />
          <Burst x={160} y={90} r={22} color="#ff9b6b" delay={1.3} />
          <Burst x={296} y={36} r={18} color="#b8a6ff" delay={1.9} />
          <g fill="rgb(10 14 50 / 0.75)">
            <path d="M120 200 V150 h18 v-20 h12 v20 h14 v-36 h22 v36 h10 v-54 l12 -12 l12 12 v54 h14 v-28 h20 v28 h12 v-40 h24 v40 h30 V200 Z" />
          </g>
          <g fill="#ffd84d" opacity="0.8">
            {[[160, 128], [168, 140], [206, 112], [214, 124], [262, 140], [292, 150], [300, 162]].map(([x, y]) => (
              <rect key={`${x}${y}`} x={x} y={y} width="4" height="5" />
            ))}
          </g>
        </g>
      );
    case "eid":
    case "lantern":
      return (
        <g>
          <Sparkles n={22} />
          <g transform="translate(268 44)">
            <circle r="30" fill={`url(#${id}glow)`} />
            <path d="M8 -22 A24 24 0 1 0 8 22 A19 19 0 1 1 8 -22 Z" fill="#ffe08a" />
          </g>
          <g fill="rgb(8 40 36 / 0.7)">
            <path d="M120 200 V146 Q150 104 180 146 V200 Z" />
            <rect x="196" y="96" width="10" height="104" />
            <path d="M193 98 L201 78 L209 98 Z" />
            <path d="M210 200 V130 Q240 86 270 130 V200 Z" />
            <rect x="282" y="110" width="9" height="90" />
            <path d="M279 112 L286 94 L293 112 Z" />
          </g>
          <Lantern x={150} y={58} s={0.8} color="#e0a53a" />
          <Lantern x={192} y={44} s={0.95} color="#1f9b77" delay={0.6} />
          <Lantern x={232} y={70} s={0.7} color="#d0503a" delay={1.1} />
        </g>
      );
    case "diwali":
      return (
        <g>
          <Sparkles n={18} color="#ffe7a1" />
          <g transform="translate(236 120)">
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse key={i} rx="14" ry="44" transform={`rotate(${i * 30})`} fill={["#ff6a3d", "#ffcf3f", "#e84393", "#2ec4a0"][i % 4]} opacity="0.55" />
            ))}
            {Array.from({ length: 8 }, (_, i) => (
              <ellipse key={`b${i}`} rx="8" ry="24" transform={`rotate(${i * 45 + 22})`} fill="#fff4c0" opacity="0.7" />
            ))}
            <circle r="10" fill="#ffcf3f" />
          </g>
          <Diya x={150} y={176} s={1} />
          <Diya x={196} y={186} s={0.85} delay={0.4} />
          <Diya x={280} y={184} s={0.9} delay={0.8} />
          <Diya x={312} y={176} s={0.75} delay={1.2} />
          <path d="M120 36 Q200 64 320 30" stroke="#ffd84d" strokeWidth="1.4" fill="none" opacity="0.8" />
          {[140, 168, 196, 224, 252, 280, 308].map((x, i) => (
            <circle key={x} cx={x} cy={44 + Math.sin(i) * 4} r="3.2" fill={["#ffd84d", "#ff8a5b", "#fff"][i % 3]} className="fest-twinkle" style={{ animationDelay: `${i * 0.25}s` }} />
          ))}
        </g>
      );
    case "holi":
      return (
        <g>
          {[
            [210, 70, 56, "#ff4f8b"], [270, 110, 50, "#ffcc33"], [180, 140, 44, "#38c3ff"], [290, 40, 36, "#7c5cff"], [240, 160, 40, "#3ddc84"], [150, 60, 30, "#ff8a3d"],
          ].map(([x, y, r, c], i) => (
            <g key={i} className="fest-bloom" style={{ animationDelay: `${i * 0.35}s` }}>
              <circle cx={x as number} cy={y as number} r={r as number} fill={c as string} opacity="0.5" />
              <circle cx={(x as number) + 10} cy={(y as number) - 8} r={(r as number) * 0.55} fill={c as string} opacity="0.7" />
              {Array.from({ length: 6 }, (_, k) => (
                <circle key={k} cx={(x as number) + Math.cos(k) * (r as number) * 1.15} cy={(y as number) + Math.sin(k) * (r as number) * 1.15} r="4" fill={c as string} opacity="0.8" />
              ))}
            </g>
          ))}
        </g>
      );
    case "lunar":
      return (
        <g>
          <Sparkles n={16} color="#ffe7a1" />
          <g transform="translate(286 46)">
            <circle r="32" fill={`url(#${id}glow)`} />
            <circle r="20" fill="#ffe9a8" />
          </g>
          <path d="M110 22 Q210 50 320 18" stroke="#3a1d10" strokeWidth="1.5" fill="none" />
          <Lantern x={150} y={70} s={0.85} />
          <Lantern x={200} y={82} s={1} delay={0.5} />
          <Lantern x={250} y={74} s={0.8} delay={1} />
          <path d="M120 200 C150 170 190 168 220 180 C250 170 290 168 320 186 V200 Z" fill="rgb(60 8 12 / 0.55)" />
        </g>
      );
    case "onam":
      return (
        <g transform="translate(236 104)">
          {[64, 52, 40, 28, 16].map((r, i) => (
            <circle key={r} r={r} fill={["#f7c531", "#ff7a1a", "#e9452f", "#ffe36b", "#ffffff"][i]} />
          ))}
          {Array.from({ length: 16 }, (_, i) => (
            <ellipse key={i} rx="7" ry="16" cy="-46" transform={`rotate(${i * 22.5})`} fill={i % 2 ? "#8c2bb5" : "#2fa35a"} opacity="0.85" />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={`p${i}`} rx="5" ry="10" cy="-22" transform={`rotate(${i * 45})`} fill="#e9452f" />
          ))}
          <circle r="6" fill="#ffcf3f" />
          <g className="fest-twinkle">
            {Array.from({ length: 24 }, (_, i) => (
              <circle key={`d${i}`} cx={Math.cos((i / 24) * Math.PI * 2) * 70} cy={Math.sin((i / 24) * Math.PI * 2) * 70} r="2.4" fill="#fff4c0" />
            ))}
          </g>
        </g>
      );
    case "harvest":
      return (
        <g>
          <g transform="translate(270 50)">
            <circle r="40" fill={`url(#${id}glow)`} />
            <circle r="22" fill="#ffd34d" />
          </g>
          {[150, 176, 202, 228, 254, 280, 306].map((x, i) => (
            <g key={x} transform={`translate(${x} 200)`}>
              <path d={`M0 0 Q${i % 2 ? 4 : -4} -60 ${i % 2 ? 8 : -6} -${84 + (i % 3) * 10}`} stroke="#4f8a2a" strokeWidth="3" fill="none" />
              <ellipse cx={i % 2 ? 8 : -6} cy={-(88 + (i % 3) * 10)} rx="5" ry="14" fill="url(#gold)" style={{ fill: "#f2b53a" }} />
            </g>
          ))}
          <path d="M180 190 C176 170 196 160 214 166 C232 160 252 170 248 190 Z" fill="#b5502a" />
          <path d="M196 166 C198 150 206 146 214 150 C222 146 230 150 232 166" fill="#fff4dc" />
        </g>
      );
    case "halloween":
      return (
        <g>
          <g transform="translate(276 44)">
            <circle r="36" fill={`url(#${id}glow)`} />
            <circle r="22" fill="#ffe7a1" />
          </g>
          {[
            [196, 168, 30],
            [256, 176, 22],
          ].map(([x, y, r], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={r * 1.25} ry={r} fill="#f07b1d" />
              <ellipse cx={x} cy={y} rx={r * 0.55} ry={r} fill="#ff9a3a" opacity="0.6" />
              <rect x={x - 3} y={y - r - 8} width="6" height="10" rx="2" fill="#3c6b1e" />
              <path d={`M${x - r * 0.6} ${y - 4} l${r * 0.25} -8 l${r * 0.25} 8 Z M${x + r * 0.1} ${y - 4} l${r * 0.25} -8 l${r * 0.25} 8 Z`} fill="#ffe15a" />
              <path d={`M${x - r * 0.6} ${y + 6} q${r * 0.6} ${r * 0.4} ${r * 1.2} 0 l-${r * 0.2} ${r * 0.18} l-${r * 0.2} -${r * 0.12} l-${r * 0.2} ${r * 0.12} l-${r * 0.2} -${r * 0.12} Z`} fill="#ffe15a" />
            </g>
          ))}
          <Sparkles n={14} color="#ffe7a1" />
        </g>
      );
    case "easter":
      return (
        <g>
          <path d="M120 200 C170 170 260 170 320 186 V200 Z" fill="#7ccf72" />
          {[
            [180, 164, "#ff9cc2", "#fff"], [214, 172, "#8fd3ff", "#ffe36b"], [248, 162, "#ffe36b", "#9b7bff"], [282, 172, "#b39bff", "#fff"],
          ].map(([x, y, c, d], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${i % 2 ? 8 : -8})`}>
              <ellipse rx="14" ry="19" fill={c as string} />
              <path d="M-13 -3 l6 -5 l6 5 l6 -5 l6 5 l2 0" stroke={d as string} strokeWidth="2.2" fill="none" />
              <circle cy="8" r="2.4" fill={d as string} />
            </g>
          ))}
          <Sparkles n={12} />
        </g>
      );
    case "autumn":
      return (
        <g>
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              className="fest-fall"
              style={{ animationDelay: `${i * 0.5}s` }}
              transform={`translate(${130 + ((i * 53) % 190)} ${20 + ((i * 37) % 150)}) rotate(${i * 40}) scale(${0.7 + (i % 3) * 0.2})`}
              d="M0 -12 L3 -4 L11 -6 L6 1 L10 8 L2 5 L0 12 L-2 5 L-10 8 L-6 1 L-11 -6 L-3 -4 Z"
              fill={["#e0592a", "#f2a43a", "#c2361f", "#d98a1b"][i % 4]}
            />
          ))}
        </g>
      );
    case "nation":
      return (
        <g>
          <Sparkles n={20} />
          <Burst x={200} y={62} r={30} color="#ffffff" />
          <Burst x={262} y={94} r={26} color="#ffd84d" delay={0.6} />
          <Burst x={296} y={44} r={20} color="#9fe0ff" delay={1.2} />
          <path d="M120 170 Q220 140 320 160" stroke="#ffffff" strokeWidth="10" fill="none" opacity="0.35" strokeLinecap="round" />
        </g>
      );
    case "birthday":
      return (
        <g>
          {[
            [170, 60, "#ff7aa8"], [212, 44, "#7cc4ff"], [292, 58, "#ffd84d"], [254, 36, "#b39bff"],
          ].map(([x, y, c], i) => (
            <g key={i} className="fest-sway" style={{ animationDelay: `${i * 0.4}s` }}>
              <path d={`M${x} ${(y as number) + 24} Q${(x as number) + 6} ${(y as number) + 60} ${(x as number) - 4} ${(y as number) + 90}`} stroke="#fff" strokeOpacity="0.7" strokeWidth="1" fill="none" />
              <ellipse cx={x as number} cy={y as number} rx="16" ry="20" fill={c as string} />
              <ellipse cx={(x as number) - 5} cy={(y as number) - 7} rx="4" ry="6" fill="#fff" opacity="0.5" />
            </g>
          ))}
          <rect x="206" y="148" width="72" height="40" rx="8" fill="#fff4ea" />
          <path d="M206 160 q9 8 18 0 t18 0 t18 0 t18 0" stroke="#ff7aa8" strokeWidth="5" fill="none" />
          {[222, 242, 262].map((x) => (
            <g key={x}>
              <rect x={x - 2.5} y="130" width="5" height="18" rx="2" fill="#7cc4ff" />
              <path d={`M${x} 118 C${x + 4} 124 ${x + 4} 128 ${x} 130 C${x - 4} 128 ${x - 4} 124 ${x} 118 Z`} fill="#ffcf3f" className="fest-flame" />
            </g>
          ))}
          <Sparkles n={16} />
        </g>
      );
    case "spring":
      return (
        <g>
          {Array.from({ length: 9 }, (_, i) => {
            const x = 150 + ((i * 47) % 170);
            const y = 40 + ((i * 59) % 130);
            const c = ["#ff9cc2", "#ffd84d", "#b39bff", "#7ee0b0", "#ffffff"][i % 5];
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${0.7 + (i % 3) * 0.25})`} className="fest-bloom" style={{ animationDelay: `${i * 0.3}s` }}>
                {Array.from({ length: 5 }, (_, k) => (
                  <ellipse key={k} rx="6" ry="11" cy="-9" transform={`rotate(${k * 72})`} fill={c} opacity="0.9" />
                ))}
                <circle r="4.5" fill="#ffcf3f" />
              </g>
            );
          })}
        </g>
      );
    default:
      return (
        <g>
          <Sparkles n={22} />
          <g transform="translate(240 100)">
            <path d="M-40 10 L0 -14 L40 10 L0 30 Z" fill="#ffffff" opacity="0.9" />
            <path d="M-24 16 V34 Q0 48 24 34 V16" fill="#e7ecff" />
            <path d="M40 10 V40" stroke="#ffd84d" strokeWidth="3" />
            <circle cx="40" cy="42" r="4" fill="#ffd84d" />
          </g>
        </g>
      );
  }
}

"use client";

import { useId } from "react";
import { useTheme } from "@/components/shell/preview";
import { PlaceSkyline } from "@/components/art/world";
import type { Scene } from "@/lib/courses";

/**
 * The picture in the greeting card: a London riverside painted for the time of day, different
 * from the page's own sky. Morning mist over Tower Bridge, a bright noon at Westminster, sunset
 * behind St Paul's, and the full moon over the London Eye at night.
 */
export function HeroScene({ place = "london" }: { place?: Scene }) {
  const { phase } = useTheme();
  const id = useId().replace(/:/g, "");
  // Other courses' places: their own skyline under Wisdawn's sky for the time of day.
  if (place !== "london")
    return (
      <div className={`absolute inset-0 cc-sky-${phase}`}>
        <div className="absolute inset-x-0 bottom-0 h-[80%] [--w-far:rgb(120_110_170/0.55)] [--w-mid:rgb(98_88_150/0.75)] [--w-near:rgb(70_60_120/0.9)]">
          <PlaceSkyline place={place} className="block h-full w-full" />
        </div>
      </div>
    );
  return (
    <svg viewBox="0 0 800 360" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fbaf2" />
          <stop offset="0.55" stopColor="#f6c9b4" />
          <stop offset="1" stopColor="#ffe3bd" />
        </linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f86ec" />
          <stop offset="1" stopColor="#bfe2ff" />
        </linearGradient>
        <linearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#30287e" />
          <stop offset="0.5" stopColor="#8a5cc0" />
          <stop offset="0.85" stopColor="#ff9a5c" />
          <stop offset="1" stopColor="#ffc985" />
        </linearGradient>
        <linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050a2a" />
          <stop offset="1" stopColor="#1a2a6c" />
        </linearGradient>
        <radialGradient id={`${id}sun`}>
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="0.45" stopColor="#ffe07a" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}moon`}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.3" stopColor="#eef1ff" />
          <stop offset="0.36" stopColor="#c9d4ff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#8aa0ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {phase === "morning" ? (
        <g>
          <rect width="800" height="360" fill={`url(#${id}m)`} />
          <circle cx="430" cy="262" r="120" fill={`url(#${id}sun)`} opacity="0.9" />
          <circle cx="430" cy="262" r="30" fill="#fff4d0" />
          {/* Tower Bridge in the mist */}
          <g fill="#9d8fbf" opacity="0.85">
            <rect x="520" y="170" width="44" height="128" />
            <rect x="680" y="170" width="44" height="128" />
            <path d="M516 172 L542 126 L568 172 Z M676 172 L702 126 L728 172 Z" />
            <rect x="564" y="178" width="116" height="7" />
            <rect x="564" y="190" width="116" height="4" />
            <path d="M440 298 Q490 286 520 230 M724 230 Q760 286 800 298" stroke="#9d8fbf" strokeWidth="4" fill="none" />
            <rect x="420" y="282" width="380" height="16" />
          </g>
          <rect y="248" width="800" height="16" fill="#fff" opacity="0.25" />
          <rect y="298" width="800" height="62" fill="#e9b9a6" />
          <path d="M380 304 h100 M360 318 h140 M400 334 h70" stroke="#fff6dc" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          <rect y="298" width="800" height="62" fill={`url(#${id}w)`} />
        </g>
      ) : phase === "day" ? (
        <g>
          <rect width="800" height="360" fill={`url(#${id}d)`} />
          <circle cx="660" cy="70" r="110" fill={`url(#${id}sun)`} />
          <circle cx="660" cy="70" r="26" fill="#fffbe9" />
          <g fill="#fff" opacity="0.92">
            <ellipse cx="420" cy="96" rx="64" ry="18" />
            <ellipse cx="452" cy="84" rx="36" ry="20" />
            <ellipse cx="560" cy="150" rx="46" ry="12" opacity="0.7" />
          </g>
          {/* Westminster and the Elizabeth Tower */}
          <g fill="#2f4b7c">
            <rect x="470" y="226" width="330" height="72" />
            {Array.from({ length: 16 }, (_, i) => 476 + i * 20).map((x) => (
              <path key={x} d={`M${x} 226 l4 -16 l4 16 Z`} />
            ))}
            <rect x="420" y="120" width="40" height="178" />
            <rect x="414" y="130" width="52" height="44" rx="2" />
            <rect x="423" y="92" width="34" height="40" />
            <path d="M418 94 L440 34 L462 94 Z" />
          </g>
          <circle cx="440" cy="152" r="14" fill="#f4e9c4" />
          <path d="M440 152 v-9 M440 152 l6 3" stroke="#2f4b7c" strokeWidth="2" strokeLinecap="round" />
          <rect y="298" width="800" height="62" fill="#4b82c7" />
          <path d="M620 306 h90 M600 322 h130 M640 340 h60" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <rect y="298" width="800" height="62" fill={`url(#${id}w)`} />
        </g>
      ) : phase === "evening" ? (
        <g>
          <rect width="800" height="360" fill={`url(#${id}e)`} />
          <circle cx="560" cy="290" r="150" fill={`url(#${id}sun)`} opacity="0.85" />
          <circle cx="560" cy="290" r="42" fill="#ffe0a3" />
          {/* St Paul's and the City at sunset */}
          <g fill="#2a1d4f">
            <rect x="380" y="240" width="420" height="58" />
            {[392, 420, 452, 700, 730, 760].map((x, i) => (
              <rect key={x} x={x} y={212 - (i % 3) * 18} width="24" height={90 + (i % 3) * 18} />
            ))}
            <rect x="590" y="218" width="80" height="80" />
            <rect x="606" y="196" width="48" height="24" />
            <path d="M600 198 A30 32 0 0 1 660 198 Z" />
            <rect x="627" y="150" width="6" height="18" />
            <path d="M486 298 L512 110 L538 298 Z" />
          </g>
          <g fill="#ffcf6e">
            {[[398, 230], [430, 250], [460, 236], [706, 220], [738, 246], [768, 228], [612, 256], [640, 270]].map(([x, y]) => (
              <rect key={`${x}${y}`} x={x} y={y} width="4" height="6" rx="1" />
            ))}
          </g>
          <rect y="298" width="800" height="62" fill="#3a2459" />
          <path d="M520 306 h80 M500 322 h120 M534 338 h52" stroke="#ffb066" strokeWidth="3.5" strokeLinecap="round" opacity="0.9" />
        </g>
      ) : (
        <g>
          <rect width="800" height="360" fill={`url(#${id}n)`} />
          {[[120, 40], [220, 90], [300, 30], [380, 120], [460, 60], [540, 24], [720, 150], [770, 40], [600, 170], [250, 160]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={1.4} fill="#fff" opacity="0.85" />
          ))}
          <circle cx="660" cy="86" r="110" fill={`url(#${id}moon)`} />
          <circle cx="660" cy="86" r="34" fill="#f6f7ff" />
          <g fill="#cfd5ef" opacity="0.5">
            <circle cx="650" cy="76" r="8" />
            <circle cx="672" cy="98" r="6" />
            <circle cx="664" cy="70" r="4" />
          </g>
          {/* The London Eye, lit blue */}
          <g transform="translate(470 200)">
            <path d="M0 0 L-30 98 M0 0 L-6 98" stroke="#1a2350" strokeWidth="5" strokeLinecap="round" />
            <circle r="92" fill="none" stroke="#5aa8ff" strokeWidth="3" opacity="0.9" />
            {Array.from({ length: 20 }, (_, i) => (i / 20) * Math.PI * 2).map((a) => (
              <g key={a}>
                <line x2={Math.cos(a) * 92} y2={Math.sin(a) * 92} stroke="#5aa8ff" strokeOpacity="0.35" />
                <circle cx={Math.cos(a) * 97} cy={Math.sin(a) * 97} r="3.4" fill="#bfe0ff" />
              </g>
            ))}
          </g>
          <g fill="#121a44">
            <rect x="560" y="236" width="240" height="62" />
            {[572, 610, 650, 700, 748].map((x, i) => (
              <rect key={x} x={x} y={200 - (i % 2) * 24} width="30" height={100 + (i % 2) * 24} />
            ))}
          </g>
          <g fill="#ffd27a">
            {[[580, 220], [616, 250], [656, 214], [706, 196], [754, 236], [760, 214]].map(([x, y]) => (
              <rect key={`${x}${y}`} x={x} y={y} width="4" height="6" rx="1" />
            ))}
          </g>
          <rect y="298" width="800" height="62" fill="#0b1440" />
          <path d="M630 306 h60 M610 322 h100 M640 338 h40" stroke="#dfe6ff" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
        </g>
      )}
    </svg>
  );
}

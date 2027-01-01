"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { London } from "@/components/art/scenes";

/** A glowing atom over a dark lab grid (drawn for Wisdawn). */
function ScienceArt() {
  return (
    <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <radialGradient id="wt-sci" cx="50%" cy="40%" r="75%">
          <stop offset="0%" stopColor="#1f5fa8" />
          <stop offset="60%" stopColor="#0b2250" />
          <stop offset="100%" stopColor="#050b1f" />
        </radialGradient>
        <radialGradient id="wt-core">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
        </radialGradient>
        <filter id="wt-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="300" height="400" fill="url(#wt-sci)" />
      <g stroke="#7dd3fc" strokeOpacity="0.1">
        {Array.from({ length: 8 }, (_, i) => (
          <line key={`v${i}`} x1={i * 42} y1="0" x2={i * 42} y2="400" />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 42} x2="300" y2={i * 42} />
        ))}
      </g>
      <g transform="translate(150 170)" filter="url(#wt-glow)" fill="none" stroke="#7dd3fc" strokeWidth="3">
        <ellipse rx="96" ry="32" />
        <ellipse rx="96" ry="32" transform="rotate(60)" />
        <ellipse rx="96" ry="32" transform="rotate(-60)" />
      </g>
      <circle cx="150" cy="170" r="34" fill="url(#wt-core)" />
      <g fill="#e0f2fe" filter="url(#wt-glow)">
        <circle cx="246" cy="170" r="6" />
        <circle cx="102" cy="87" r="5" />
        <circle cx="102" cy="253" r="5" />
      </g>
    </svg>
  );
}

/** Glowing circuit traces on a board (drawn for Wisdawn). */
function TechArt() {
  return (
    <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="wt-tech" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#050617" />
        </linearGradient>
        <filter id="wt-tglow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect width="300" height="400" fill="url(#wt-tech)" />
      <g fill="none" stroke="#818cf8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" filter="url(#wt-tglow)" opacity="0.9">
        <path d="M0 90 H70 L100 120 H180 L210 90 H300" />
        <path d="M0 300 H60 L90 270 H150 V220" />
        <path d="M300 310 H230 L200 280 V230" />
        <path d="M40 0 V50 L70 80" />
        <path d="M250 0 V60 L220 90" />
        <path d="M120 400 V340 L150 310" />
      </g>
      <g fill="#c7d2fe" filter="url(#wt-tglow)">
        <circle cx="70" cy="80" r="4" />
        <circle cx="220" cy="90" r="4" />
        <circle cx="150" cy="310" r="4" />
      </g>
      <rect x="100" y="150" width="100" height="100" rx="14" fill="#0b0d2a" stroke="#a5b4fc" strokeWidth="2.5" filter="url(#wt-tglow)" />
      <rect x="122" y="172" width="56" height="56" rx="8" fill="#312e81" />
      <text x="150" y="208" textAnchor="middle" fill="#e0e7ff" fontSize="22" fontFamily="var(--font-display)" fontWeight="800">AI</text>
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i} stroke="#a5b4fc" strokeWidth="2">
          <line x1={112 + i * 19} y1="150" x2={112 + i * 19} y2="138" />
          <line x1={112 + i * 19} y1="250" x2={112 + i * 19} y2="262" />
        </g>
      ))}
    </svg>
  );
}

/** A city at golden hour with a rising chart (drawn for Wisdawn). */
function BusinessArt() {
  return (
    <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="wt-biz" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b3a66" />
          <stop offset="55%" stopColor="#1e6fa8" />
          <stop offset="100%" stopColor="#f3b86b" />
        </linearGradient>
        <linearGradient id="wt-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1c3f6b" />
          <stop offset="50%" stopColor="#4f86c6" />
          <stop offset="100%" stopColor="#1c3f6b" />
        </linearGradient>
      </defs>
      <rect width="300" height="400" fill="url(#wt-biz)" />
      <g fill="url(#wt-glass)" opacity="0.95">
        <rect x="20" y="210" width="50" height="190" />
        <rect x="78" y="150" width="56" height="250" />
        <rect x="142" y="100" width="50" height="300" />
        <rect x="200" y="180" width="44" height="220" />
        <rect x="250" y="230" width="50" height="170" />
      </g>
      <g stroke="#ffffff" strokeOpacity="0.18">
        {Array.from({ length: 14 }, (_, i) => (
          <line key={i} x1="0" y1={120 + i * 20} x2="300" y2={120 + i * 20} />
        ))}
      </g>
      <polyline points="20,130 80,112 130,120 176,80 222,88 280,44" fill="none" stroke="#fde68a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="280" cy="44" r="7" fill="#fde68a" />
    </svg>
  );
}

const TILES: { label: string; href: string; art: ReactNode }[] = [
  { label: "Language", href: "/courses", art: <div className="absolute inset-0 [&_svg]:h-full [&>div]:h-full"><London time="evening" height="100%" celestial={false} /></div> },
  { label: "Science", href: "/subjects/physics", art: <ScienceArt /> },
  {
    label: "Space",
    href: "/subjects/space",
    // eslint-disable-next-line @next/next/no-img-element
    art: <img src="/worlds/space/earth-1024.webp" alt="" className="absolute inset-0 size-full object-cover object-[50%_85%]" loading="lazy" decoding="async" />,
  },
  {
    label: "Ocean",
    href: "/subjects/oceans",
    // eslint-disable-next-line @next/next/no-img-element
    art: <img src="/worlds/ocean/reef-1024.webp" alt="" className="absolute inset-0 size-full object-cover" loading="lazy" decoding="async" />,
  },
  { label: "Business", href: "/subjects/business", art: <BusinessArt /> },
  { label: "Technology", href: "/subjects/technology", art: <TechArt /> },
];

/** Home: "Explore our worlds", picture tiles that open each area of learning. */
export function WorldTiles() {
  return (
    <section aria-labelledby="worlds-h" className="glass @container rounded-[24px] p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="worlds-h" className="font-display text-h3 font-[700]">
          Explore our worlds
        </h2>
        <Link href="/courses" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-subtle px-3.5 text-small font-bold text-fg-2 hover:text-fg">
          All courses <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-2.5 @xl:grid-cols-6">
        {TILES.map((t) => (
          <motion.div key={t.label} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 360, damping: 24 }}>
            <Link href={t.href} className="group relative block aspect-[3/4] overflow-hidden rounded-[18px] ring-1 ring-white/12 shadow-[0_14px_30px_-18px_rgb(4_8_30/0.8)] outline-none focus-visible:ring-4 focus-visible:ring-[#60A5FA]">
              <span className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.06]">{t.art}</span>
              <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#040716]/90 via-[#040716]/35 to-transparent" aria-hidden />
              <span className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/12 to-transparent" aria-hidden />
              <span className="absolute inset-x-0 bottom-2.5 text-center font-display text-[15px] font-bold text-white drop-shadow">{t.label}</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

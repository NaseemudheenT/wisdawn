"use client";

import { useSyncExternalStore } from "react";

/**
 * The night moon, in tonight's real phase.
 * The phase comes from the date (a reference new moon plus the synodic month), so a
 * waxing crescent is lit on the right and a waning one on the left, as seen from the UK.
 * The surface shows the dark seas, bright rayed craters, fine regolith grain and limb
 * darkening; the dark side keeps a faint earthshine and the terminator is softened.
 * A sliver always stays lit, so the moon never disappears completely at new moon.
 */

const REF_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const SYNODIC_DAYS = 29.530588853;

function phaseNow() {
  const days = (Date.now() - REF_NEW_MOON) / 86_400_000;
  const p = (((days / SYNODIC_DAYS) % 1) + 1) % 1;
  // Hourly precision is plenty and keeps the snapshot stable between renders.
  return Math.round(Math.min(Math.max(p, 0.11), 0.89) * 720) / 720;
}

const subscribe = () => () => {};

/** Shadow over the dark part of the disc, drawn in a -50..50 box. */
function shadowPath(p: number) {
  const rx = Math.abs(Math.cos(2 * Math.PI * p)) * 50;
  if (p < 0.5) {
    // Waxing: dark limb on the left; the terminator bulges right while a crescent.
    const sweep = p < 0.25 ? 0 : 1;
    return `M0 -50 A50 50 0 0 0 0 50 A${rx} 50 0 0 ${sweep} 0 -50 Z`;
  }
  // Waning: dark limb on the right; the terminator bulges left while a crescent.
  const sweep = p < 0.75 ? 0 : 1;
  return `M0 -50 A50 50 0 0 1 0 50 A${rx} 50 0 0 ${sweep} 0 -50 Z`;
}

export function Moon() {
  const p = useSyncExternalStore(subscribe, phaseNow, () => null);
  const lit = p === null ? 1 : (1 - Math.cos(2 * Math.PI * p)) / 2;
  const glow = 0.16 + 0.34 * lit;
  return (
    <span
      className="moon-disc"
      style={
        p === null
          ? undefined
          : { boxShadow: `0 0 36px 8px rgb(215 222 255 / ${glow.toFixed(2)}), 0 0 90px 30px rgb(160 170 255 / ${(glow * 0.36).toFixed(2)})` }
      }
    >
      <svg viewBox="-50 -50 100 100" className="absolute inset-0 size-full">
        <defs>
          <filter id="maria" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
          <filter id="regolith" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="7" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.35  0 0 0 0 0.33  0 0 0 0.55 -0.12" />
          </filter>
          <radialGradient id="limb" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.7" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#3a3a44" stopOpacity="0.38" />
          </radialGradient>
        </defs>
        {/* The dark seas of the near side, roughly where they really are. */}
        <g fill="#8d8b85" opacity="0.62" filter="url(#maria)">
          <ellipse cx="-14" cy="-18" rx="16" ry="13" />
          <ellipse cx="8" cy="-21" rx="9" ry="8" />
          <ellipse cx="17" cy="-5" rx="11" ry="9" />
          <ellipse cx="35" cy="-13" rx="6" ry="5" />
          <ellipse cx="-31" cy="4" rx="13" ry="24" transform="rotate(10 -31 4)" />
          <ellipse cx="-10" cy="19" rx="10" ry="7" />
          <ellipse cx="31" cy="9" rx="7" ry="9" />
          <ellipse cx="21" cy="15" rx="5" ry="5" />
          <ellipse cx="-28" cy="24" rx="5" ry="5" />
          <ellipse cx="2" cy="-2" rx="5" ry="4" />
        </g>
        <rect x="-50" y="-50" width="100" height="100" filter="url(#regolith)" opacity="0.5" />
        {/* Bright young craters: Tycho with its rays, Copernicus, Kepler. */}
        <g stroke="#fff" strokeOpacity="0.16" strokeWidth="0.8">
          <path d="M-6 37 L-30 10 M-6 37 L-2 0 M-6 37 L18 12 M-6 37 L-26 46 M-6 37 L14 46" />
        </g>
        <circle cx="-6" cy="37" r="2.2" fill="#fbfaf5" opacity="0.85" />
        <circle cx="-19" cy="-1" r="1.6" fill="#f4f2ea" opacity="0.7" />
        <circle cx="-33" cy="-3" r="1" fill="#f4f2ea" opacity="0.6" />
        <circle cx="0" cy="0" r="50" fill="url(#limb)" />
      </svg>
      {p === null ? null : (
        <svg viewBox="-50 -50 100 100" className="absolute -inset-px size-[calc(100%+2px)]">
          <defs>
            <filter id="terminator" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="1.6" />
            </filter>
          </defs>
          <path d={shadowPath(p)} fill="rgb(15 14 44 / 0.965)" filter="url(#terminator)" />
        </svg>
      )}
    </span>
  );
}

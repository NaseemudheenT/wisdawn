"use client";

import { useSyncExternalStore } from "react";

/**
 * The night moon, in tonight's real phase.
 * The phase comes from the date (a reference new moon plus the synodic month), so a
 * waxing crescent is lit on the right and a waning one on the left, as seen from the UK.
 * The dark side keeps a faint earthshine, and the terminator is softened like the real thing.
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
      <span className="crater left-[22%] top-[26%] size-[18%]" />
      <span className="crater left-[56%] top-[48%] size-[24%]" />
      <span className="crater left-[30%] top-[62%] size-[12%]" />
      <span className="crater left-[62%] top-[20%] size-[10%]" />
      <span className="crater left-[14%] top-[50%] size-[8%]" />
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

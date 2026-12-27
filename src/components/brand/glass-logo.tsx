"use client";

import { GlassIconReveal } from "@/components/ui/liquid-glass-logo-reveal";

/**
 * The Wisdawn mark forming inside a drop of liquid glass that spreads into our light sky-blue app-icon tile: the 3D W is bent by the glass rim into colour, then the glass settles into a clear plate. Slow and calm on purpose.
 * Draws on a clear background, so the sky shows around it. Falls back to a plain mark without WebGL 2.
 */
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="104 140 304 250"><defs><linearGradient id="face" x1="0" y1="152" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6fc3ff"/><stop offset="0.35" stop-color="#4a8bff"/><stop offset="0.7" stop-color="#3f5ff2"/><stop offset="1" stop-color="#5a3fe0"/></linearGradient><mask id="hi" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#fff" stroke-width="60" stroke-linecap="round" stroke-linejoin="round"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#000" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(5 10)"/></mask></defs><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#141f6e" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 25.5)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#141f6e" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 23.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#141f6e" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 22.1)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#141f6e" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 20.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#141f6e" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 18.7)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#1d2c94" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 17.0)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#1d2c94" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 15.3)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#1d2c94" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 13.6)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#1d2c94" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 11.9)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#1d2c94" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 10.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#2a3fc4" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 8.5)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#2a3fc4" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 6.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#2a3fc4" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 5.1)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#2a3fc4" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#2a3fc4" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 1.7)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#14206b" stroke-width="66" stroke-linecap="round" stroke-linejoin="round"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="url(#face)" stroke-width="60" stroke-linecap="round" stroke-linejoin="round"/><rect width="512" height="512" fill="#f2fbff" opacity="0.95" mask="url(#hi)"/></svg>`;

export function GlassLogo({
  tile = 150,
  className,
  play = true,
  speed = 0.55,
}: {
  /** Size of the finished tile, in px */
  tile?: number;
  className?: string;
  /** false: show the finished icon at once */
  play?: boolean;
  speed?: number;
}) {
  return (
    <GlassIconReveal
      logo={MARK}
      label="Wisdawn"
      look="light"
      transparent
      iconPlate
      keepPlate
      originalColors
      plateColor="#dcedff"
      background="#eef7ff"
      tileSize={tile}
      logoScale={0.66}
      finalScale={1}
      loop={false}
      speed={speed}
      time={play ? undefined : 3.9}
      className={className}
      tuning={{ startZoom: 1.45, drift: 0.03, ripple: 0.25, bounce: 0, swell: 0.3, sheen: 0.8, lightTurn: 0.55, response: 0.6, present: 2.8, glide: 2.6 }}
    />
  );
}

"use client";

import { GlassIconReveal } from "@/components/ui/liquid-glass-logo-reveal";

/**
 * The Wisdawn mark forming inside a drop of liquid glass that spreads into our violet-to-blue app-icon tile (the Start button's colours): the ribbon W is bent by the glass rim into colour, then the glass settles into a clear plate. Slow and calm on purpose.
 * Draws on a clear background, so the sky shows around it. Falls back to a plain mark without WebGL 2.
 */
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="104 136 304 270"><defs><linearGradient id="gl-lite" x1="0" y1="150" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#eef3ff"/><stop offset="1" stop-color="#cfdcff"/></linearGradient><linearGradient id="gl-deep" x1="0" y1="200" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e3e9ff"/><stop offset="0.6" stop-color="#c2ceff"/><stop offset="1" stop-color="#a6b3f8"/></linearGradient></defs><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#1c1466" transform="translate(0 22.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#1c1466" transform="translate(0 20.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#1c1466" transform="translate(0 19.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#1c1466" transform="translate(0 17.6)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#1c1466" transform="translate(0 16.0)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#281c8c" transform="translate(0 14.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#281c8c" transform="translate(0 12.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#281c8c" transform="translate(0 11.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#281c8c" transform="translate(0 9.6)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#281c8c" transform="translate(0 8.0)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#3527b3" transform="translate(0 6.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#3527b3" transform="translate(0 4.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#3527b3" transform="translate(0 3.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#3527b3" transform="translate(0 1.6)"/><path d="M202 336 L256 230" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#gl-deep)"/><path d="M310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#gl-deep)"/><path d="M144 182 L202 336" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#gl-lite)"/><path d="M256 230 L310 336" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#gl-lite)"/></svg>`;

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
      look="dark"
      transparent
      iconPlate
      keepPlate
      originalColors
      plateColor="#5a4cf2"
      background="#2a2370"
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

"use client";

import { GlassIconReveal } from "@/components/ui/liquid-glass-logo-reveal";

/**
 * The Wisdawn mark forming inside a drop of liquid glass that spreads into our app-icon tile: the glossy 3D W is bent by the glass rim into colour, then the glass settles into a clear plate. Slow and calm on purpose.
 * Draws on a clear background, so the sky shows around it. Falls back to a plain mark without WebGL 2.
 */
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="104 140 304 250"><defs><linearGradient id="face" x1="0" y1="152" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff"/><stop offset="0.22" stop-color="#c8f3ff"/><stop offset="0.5" stop-color="#76b6ff"/><stop offset="0.78" stop-color="#5a6cff"/><stop offset="1" stop-color="#6d4cf0"/></linearGradient><linearGradient id="gloss" x1="0" y1="160" x2="0" y2="280" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#150f52" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 25.5)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#150f52" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 23.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#150f52" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 22.1)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#150f52" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 20.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#150f52" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 18.7)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#231a7a" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 17.0)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#231a7a" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 15.3)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#231a7a" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 13.6)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#231a7a" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 11.9)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#231a7a" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 10.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#3a2fb8" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 8.5)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#3a2fb8" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 6.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#3a2fb8" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 5.1)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#3a2fb8" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#3a2fb8" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 1.7)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="url(#face)" stroke-width="60" stroke-linecap="round" stroke-linejoin="round"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="url(#gloss)" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" transform="translate(-7 -11)" opacity="0.75"/></svg>`;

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
      plateColor="#070a26"
      background="#05071c"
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

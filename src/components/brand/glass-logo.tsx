"use client";

import { GlassIconReveal } from "@/components/ui/liquid-glass-logo-reveal";

/**
 * The Wisdawn mark forming inside a drop of liquid glass that spreads into our royal app-icon tile: the platinum ribbon W is bent by the glass rim into colour, then the glass settles into a clear plate. Slow and calm on purpose.
 * Draws on a clear background, so the sky shows around it. Falls back to a plain mark without WebGL 2.
 */
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="104 136 304 270"><defs><linearGradient id="gl-lite" x1="0" y1="150" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff"/><stop offset="0.6" stop-color="#eef1ff"/><stop offset="1" stop-color="#d3dbff"/></linearGradient><linearGradient id="gl-deep" x1="0" y1="180" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#dfe4ff"/><stop offset="0.6" stop-color="#b7c2fb"/><stop offset="1" stop-color="#97a3f0"/></linearGradient><radialGradient id="gl-gold"><stop offset="0" stop-color="#fff3c4"/><stop offset="0.55" stop-color="#ffc93f"/><stop offset="1" stop-color="#e9940f"/></radialGradient><radialGradient id="gl-gglow"><stop offset="0" stop-color="#ffd25e" stop-opacity="0.6"/><stop offset="1" stop-color="#ffd25e" stop-opacity="0"/></radialGradient></defs><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#0d0940" transform="translate(0 22.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#0d0940" transform="translate(0 20.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#0d0940" transform="translate(0 19.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#0d0940" transform="translate(0 17.6)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#0d0940" transform="translate(0 16.0)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#17106a" transform="translate(0 14.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#17106a" transform="translate(0 12.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#17106a" transform="translate(0 11.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#17106a" transform="translate(0 9.6)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#17106a" transform="translate(0 8.0)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#231a92" transform="translate(0 6.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#231a92" transform="translate(0 4.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#231a92" transform="translate(0 3.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#231a92" transform="translate(0 1.6)"/><path d="M202 336 L256 230" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#gl-deep)"/><path d="M310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#gl-deep)"/><path class="wl-face" d="M144 182 L202 336" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#gl-lite)"/><path d="M256 230 L310 336" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#gl-lite)"/></svg>`;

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
      plateColor="#2f2bb4"
      background="#120c4a"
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

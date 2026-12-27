import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/**
 * The Wisdawn logo: a 3D W folded like a ribbon, in platinum (the falling strokes white, the rising strokes in soft
 * periwinkle shade), with indigo depth and a soft shadow, on a deep royal tile (a richer version of the Start button's
 * violet-to-blue) with smooth corners and a fine rim. Drawn by scripts/brand/make-logo.py. It lives (globals.css,
 * .wis-logo): the W pops in, pointing at it lifts the W and sends a shine across, and from 36 px a small gold light
 * circles the W all the time, behind it at the top and in front at the bottom, its orbit slowly tilting.
*/
const ART = `<defs><linearGradient id="__ID__bg" x1="-47" y1="81" x2="559" y2="431" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4b25d9"/><stop offset="0.48" stop-color="#2f2bb4"/><stop offset="1" stop-color="#173aa6"/></linearGradient><radialGradient id="__ID__glow" cx="256" cy="150" r="300" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9d8cff" stop-opacity="0.55"/><stop offset="0.55" stop-color="#6f63ff" stop-opacity="0.12"/><stop offset="1" stop-color="#6f63ff" stop-opacity="0"/></radialGradient><linearGradient id="__ID__shade" x1="0" y1="260" x2="0" y2="512" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0a0738" stop-opacity="0"/><stop offset="1" stop-color="#0a0738" stop-opacity="0.45"/></linearGradient><linearGradient id="__ID__lite" x1="0" y1="150" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff"/><stop offset="0.6" stop-color="#eef1ff"/><stop offset="1" stop-color="#d3dbff"/></linearGradient><linearGradient id="__ID__deep" x1="0" y1="180" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#dfe4ff"/><stop offset="0.6" stop-color="#b7c2fb"/><stop offset="1" stop-color="#97a3f0"/></linearGradient><radialGradient id="__ID__gold"><stop offset="0" stop-color="#fff3c4"/><stop offset="0.55" stop-color="#ffc93f"/><stop offset="1" stop-color="#e9940f"/></radialGradient><radialGradient id="__ID__gglow"><stop offset="0" stop-color="#ffd25e" stop-opacity="0.6"/><stop offset="1" stop-color="#ffd25e" stop-opacity="0"/></radialGradient><linearGradient id="__ID__rim" x1="0" y1="16" x2="0" y2="496" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="1" stop-color="#9fb0ff" stop-opacity="0.25"/></linearGradient><linearGradient id="__ID__shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="__ID__soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="10"/></filter><clipPath id="__ID__clip"><rect x="16" y="16" width="480" height="480" rx="112"/></clipPath><clipPath id="__ID__wclip"><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#000"/></clipPath></defs><g clip-path="url(#__ID__clip)"><rect width="512" height="512" fill="url(#__ID__bg)"/><rect width="512" height="512" fill="url(#__ID__glow)"/><rect width="512" height="512" fill="url(#__ID__shade)"/><ellipse cx="256" cy="392" rx="122" ry="15" fill="#05031f" opacity="0.55" filter="url(#__ID__soft)"/><g class="wl-orbit" transform="rotate(-12 256 268)"><clipPath id="__ID__far"><rect x="-200" y="-132" width="912" height="400"/></clipPath><animateTransform attributeName="transform" type="rotate" values="-12 256 268;6 256 268;-18 256 268;-12 256 268" dur="29s" repeatCount="indefinite"/><g clip-path="url(#__ID__far)"><g opacity="0.14"><circle r="5" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.42s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="0.20"><circle r="6" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.35s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="0.26"><circle r="7" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.28s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="0.32"><circle r="8" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.21s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="0.38"><circle r="9" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.14s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="0.44"><circle r="10" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.07s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="1.00"><circle r="42" fill="url(#__ID__gglow)"/><circle r="17" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.00s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g></g></g><g class="wl-lift"><g class="wl-w" transform="translate(0 -6)"><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#0d0940" transform="translate(0 22.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#0d0940" transform="translate(0 20.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#0d0940" transform="translate(0 19.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#0d0940" transform="translate(0 17.6)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#0d0940" transform="translate(0 16.0)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#17106a" transform="translate(0 14.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#17106a" transform="translate(0 12.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#17106a" transform="translate(0 11.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#17106a" transform="translate(0 9.6)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#17106a" transform="translate(0 8.0)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#231a92" transform="translate(0 6.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#231a92" transform="translate(0 4.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#231a92" transform="translate(0 3.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#231a92" transform="translate(0 1.6)"/><path d="M202 336 L256 230" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#__ID__deep)"/><path d="M310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#__ID__deep)"/><path class="wl-face" d="M144 182 L202 336" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#__ID__lite)"/><path d="M256 230 L310 336" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#__ID__lite)"/><rect class="wl-shine" x="-120" y="140" width="70" height="240" fill="url(#__ID__shine)" clip-path="url(#__ID__wclip)"/></g></g><g class="wl-orbit" transform="rotate(-12 256 268)"><clipPath id="__ID__near"><rect x="-200" y="268" width="912" height="400"/></clipPath><animateTransform attributeName="transform" type="rotate" values="-12 256 268;6 256 268;-18 256 268;-12 256 268" dur="29s" repeatCount="indefinite"/><g clip-path="url(#__ID__near)"><g opacity="0.14"><circle r="5" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.42s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="0.20"><circle r="6" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.35s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="0.26"><circle r="7" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.28s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="0.32"><circle r="8" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.21s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="0.38"><circle r="9" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.14s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="0.44"><circle r="10" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.07s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g><g opacity="1.00"><circle r="42" fill="url(#__ID__gglow)"/><circle r="17" fill="url(#__ID__gold)"/><animateMotion dur="7s" repeatCount="indefinite" begin="-0.00s" path="M454 268 A198 62 0 1 1 58 268 A198 62 0 1 1 454 268Z"/></g></g></g></g><rect x="17.5" y="17.5" width="477" height="477" rx="110.5" fill="none" stroke="url(#__ID__rim)" stroke-width="3"/>`;

/**
 * The Wisdawn logo on its rounded tile. Every gradient id is unique to this copy, so many can share a page. From 36 px
 * up it pops in when it appears and responds to the pointer; smaller copies stay still.
 */
export function Emblem({ size = 48, className, glow = true }: { size?: number; className?: string; glow?: boolean }) {
  const id = `w${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      className={cn("shrink-0", size >= 36 && "wis-logo wl-play", className)}
      style={glow ? { filter: "drop-shadow(0 4px 12px rgb(90 108 255 / 0.35))" } : undefined}
      aria-hidden
      focusable="false"
      dangerouslySetInnerHTML={{ __html: ART.replace(/__ID__/g, id) }}
    />
  );
}

/** App icon: the mark on a soft tile, used for install icons and the favicon. */
export function AppIcon({ size = 64, className }: { size?: number; className?: string }) {
  return <Emblem size={size} glow={false} className={className} />;
}

/** The wordmark, set in Bricolage Grotesque; the dot of the "i" is a small diamond of light in the logo's colours. */
export function Wordmark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-baseline whitespace-nowrap font-brand font-[700] leading-none tracking-[-0.02em] text-[#121a5c] dark:text-white", className)}
      style={{ fontSize: size }}
      aria-label={brand.name}
    >
      <span aria-hidden>W</span>
      <span aria-hidden className="relative">
        {"\u0131"}
        <span className="sun-dot" />
      </span>
      <span aria-hidden>sdawn</span>
    </span>
  );
}

export function BrandLockup({ size = 36, className, stacked }: { size?: number; className?: string; stacked?: boolean }) {
  return (
    <span className={cn("inline-flex items-center", stacked ? "flex-col gap-3" : "gap-2", className)}>
      <Emblem size={size} />
      <Wordmark size={size * (stacked ? 1.2 : 0.78)} />
    </span>
  );
}

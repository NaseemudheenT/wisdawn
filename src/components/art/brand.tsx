import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/**
 * The Wisdawn logo: a 3D W folded like a ribbon (the falling strokes catch the light in white, the rising strokes
 * sit in soft periwinkle shade), with real indigo depth and a soft shadow, on a tile in the Start button's own
 * violet-to-blue gradient, with smooth corners and a fine white rim. Nothing else: no aurora, no shade over the front, no lines inside the W, no dots. It moves (globals.css,
 * .wis-logo): the W pops in when it first appears, and pointing at it lifts the W and sends a shine across.
*/
const ART = `<defs><linearGradient id="__ID__bg" x1="-47" y1="81" x2="559" y2="431" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7146ff"/><stop offset="0.45" stop-color="#5a4cf2"/><stop offset="1" stop-color="#3b6df0"/></linearGradient><radialGradient id="__ID__glow" cx="256" cy="230" r="220" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff" stop-opacity="0.3"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient><linearGradient id="__ID__lite" x1="0" y1="150" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#eef3ff"/><stop offset="1" stop-color="#cfdcff"/></linearGradient><linearGradient id="__ID__deep" x1="0" y1="200" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e3e9ff"/><stop offset="0.6" stop-color="#c2ceff"/><stop offset="1" stop-color="#a6b3f8"/></linearGradient><linearGradient id="__ID__rim" x1="0" y1="16" x2="0" y2="496" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffffff" stop-opacity="0.6"/><stop offset="1" stop-color="#a9b9ff" stop-opacity="0.35"/></linearGradient><linearGradient id="__ID__shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="__ID__soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="10"/></filter><clipPath id="__ID__clip"><rect x="16" y="16" width="480" height="480" rx="112"/></clipPath><clipPath id="__ID__wclip"><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#000"/></clipPath></defs><g clip-path="url(#__ID__clip)"><rect width="512" height="512" fill="url(#__ID__bg)"/><rect width="512" height="512" fill="url(#__ID__glow)"/><ellipse cx="256" cy="388" rx="128" ry="16" fill="#120c4a" opacity="0.5" filter="url(#__ID__soft)"/><g class="wl-lift"><g class="wl-w" transform="translate(0 -12)"><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#1c1466" transform="translate(0 22.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#1c1466" transform="translate(0 20.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#1c1466" transform="translate(0 19.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#1c1466" transform="translate(0 17.6)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#1c1466" transform="translate(0 16.0)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#281c8c" transform="translate(0 14.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#281c8c" transform="translate(0 12.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#281c8c" transform="translate(0 11.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#281c8c" transform="translate(0 9.6)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#281c8c" transform="translate(0 8.0)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#3527b3" transform="translate(0 6.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#3527b3" transform="translate(0 4.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#3527b3" transform="translate(0 3.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="#3527b3" transform="translate(0 1.6)"/><path d="M202 336 L256 230" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#__ID__deep)"/><path d="M310 336 L368 182" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#__ID__deep)"/><path class="wl-face" d="M144 182 L202 336" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#__ID__lite)"/><path d="M256 230 L310 336" fill="none" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" stroke="url(#__ID__lite)"/><rect class="wl-shine" x="-120" y="140" width="70" height="240" fill="url(#__ID__shine)" clip-path="url(#__ID__wclip)"/></g></g></g><rect x="17" y="17" width="478" height="478" rx="111" fill="none" stroke="url(#__ID__rim)" stroke-width="3"/>`;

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

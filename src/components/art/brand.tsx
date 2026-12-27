import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/**
 * The Wisdawn logo: a 3D W, ice-blue at the top through blue to violet, cel-shaded like anime art (a crisp light band
 * on the edges facing the light, a crisp shade on the far edges, a bright rim light round it) with real depth,
 * standing on a glowing ring inside a fine instrument dial, above a horizon lit by the dawn, under a drifting aurora
 * in Wisdawn's cyan, mint and violet, on a midnight tile with smooth corners and a fine double rim. It moves
 * (globals.css, .wis-logo): the W pops in when it first appears, the aurora drifts, the dial turns, the ring breathes,
 * and pointing at it lifts the W and sends a shine across.
 * The same drawing makes the favicon and every install icon (src/app/icon.svg, public/icons, src/app/apple-icon.png).
 */
const ART = `<defs><radialGradient id="__ID__bg" cx="256" cy="150" r="440" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#26307a"/><stop offset="0.5" stop-color="#0e1446"/><stop offset="1" stop-color="#04061a"/></radialGradient><linearGradient id="__ID__auroraA" x1="0" y1="0" x2="512" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5ff0ff" stop-opacity="0"/><stop offset="0.4" stop-color="#5ff0ff" stop-opacity="0.7"/><stop offset="1" stop-color="#7a6bff" stop-opacity="0"/></linearGradient><linearGradient id="__ID__auroraB" x1="0" y1="0" x2="512" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8f75ff" stop-opacity="0"/><stop offset="0.6" stop-color="#8f75ff" stop-opacity="0.65"/><stop offset="1" stop-color="#3f8cff" stop-opacity="0"/></linearGradient><linearGradient id="__ID__auroraC" x1="0" y1="0" x2="512" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6ff3c4" stop-opacity="0"/><stop offset="0.5" stop-color="#6ff3c4" stop-opacity="0.55"/><stop offset="1" stop-color="#5ff0ff" stop-opacity="0"/></linearGradient><radialGradient id="__ID__dawn" cx="256" cy="390" r="200" gradientTransform="matrix(1 0 0 0.3 0 273)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8fe8ff" stop-opacity="0.7"/><stop offset="0.45" stop-color="#5b6cff" stop-opacity="0.28"/><stop offset="1" stop-color="#5b6cff" stop-opacity="0"/></radialGradient><linearGradient id="__ID__face" x1="0" y1="152" x2="0" y2="372" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#bff4ff"/><stop offset="0.3" stop-color="#7cc8ff"/><stop offset="0.62" stop-color="#5a78ff"/><stop offset="1" stop-color="#6a45ee"/></linearGradient><linearGradient id="__ID__rimlight" x1="0" y1="150" x2="0" y2="370" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e8fdff"/><stop offset="1" stop-color="#7fe9ff"/></linearGradient><linearGradient id="__ID__ring" x1="96" y1="0" x2="416" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#5ff0ff" stop-opacity="0.12"/><stop offset="0.5" stop-color="#bff6ff" stop-opacity="0.95"/><stop offset="1" stop-color="#8f75ff" stop-opacity="0.18"/></linearGradient><radialGradient id="__ID__pad" cx="256" cy="384" r="150" gradientTransform="matrix(1 0 0 0.24 0 291.8)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7fd8ff" stop-opacity="0.55"/><stop offset="0.7" stop-color="#5b6cff" stop-opacity="0.16"/><stop offset="1" stop-color="#5b6cff" stop-opacity="0"/></radialGradient><linearGradient id="__ID__rim" x1="0" y1="16" x2="0" y2="496" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#cfe8ff" stop-opacity="0.55"/><stop offset="0.5" stop-color="#8f75ff" stop-opacity="0.12"/><stop offset="1" stop-color="#5ff0ff" stop-opacity="0.35"/></linearGradient><linearGradient id="__ID__shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><radialGradient id="__ID__spot" cx="256" cy="236" r="210" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#9fb4ff" stop-opacity="0.4"/><stop offset="1" stop-color="#9fb4ff" stop-opacity="0"/></radialGradient><filter id="__ID__blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="14"/></filter><filter id="__ID__soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter><filter id="__ID__glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter><mask id="__ID__hi" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#fff" stroke-width="60" stroke-linecap="round" stroke-linejoin="round"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#000" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(5 10)"/></mask><mask id="__ID__lo" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#fff" stroke-width="60" stroke-linecap="round" stroke-linejoin="round"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#000" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(-9 -13)"/></mask><clipPath id="__ID__clip"><rect x="16" y="16" width="480" height="480" rx="112"/></clipPath><clipPath id="__ID__wclip"><path d="M144 182 L202 336 L256 230 L310 336 L368 182" stroke="#000" stroke-width="60"/><rect x="110" y="150" width="292" height="200"/></clipPath></defs><g clip-path="url(#__ID__clip)"><rect width="512" height="512" fill="url(#__ID__bg)"/><rect width="512" height="512" fill="url(#__ID__spot)"/><g class="wl-aurora" filter="url(#__ID__blur)"><path d="M-20 150 C 90 90, 200 170, 300 110 S 470 70, 540 120" fill="none" stroke="url(#__ID__auroraA)" stroke-width="36" stroke-linecap="round" opacity="0.7"/><path d="M-20 200 C 120 150, 230 220, 340 160 S 480 140, 540 180" fill="none" stroke="url(#__ID__auroraB)" stroke-width="28" stroke-linecap="round" opacity="0.65"/><path d="M-20 104 C 110 60, 220 120, 330 74 S 480 40, 540 70" fill="none" stroke="url(#__ID__auroraC)" stroke-width="22" stroke-linecap="round" opacity="0.5"/></g><g fill="none" stroke="#bff6ff" stroke-linecap="round"><circle cx="256" cy="262" r="176" stroke-opacity="0.16" stroke-width="1.5" stroke-dasharray="2 9"/><path class="wl-dial" d="M104 196 A176 176 0 0 1 196 98" stroke-opacity="0.55" stroke-width="2.5"/><path class="wl-dial" d="M408 328 A176 176 0 0 1 362 402" stroke-opacity="0.4" stroke-width="2.5"/></g><rect width="512" height="512" fill="url(#__ID__dawn)"/><ellipse cx="256" cy="384" rx="150" ry="36" fill="url(#__ID__pad)"/><ellipse class="wl-ring" cx="256" cy="384" rx="138" ry="30" fill="none" stroke="url(#__ID__ring)" stroke-width="3"/><ellipse cx="256" cy="384" rx="112" ry="22" fill="none" stroke="#bff6ff" stroke-opacity="0.22" stroke-width="1.5"/><ellipse cx="256" cy="384" rx="120" ry="14" fill="#02030f" opacity="0.6" filter="url(#__ID__soft)"/><g class="wl-lift"><g class="wl-w" transform="translate(0 -10)"><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#110c46" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 25.5)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#110c46" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 23.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#110c46" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 22.1)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#110c46" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 20.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#110c46" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 18.7)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#1e1670" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 17.0)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#1e1670" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 15.3)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#1e1670" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 13.6)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#1e1670" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 11.9)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#1e1670" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 10.2)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#3326b0" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 8.5)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#3326b0" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 6.8)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#3326b0" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 5.1)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#3326b0" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3.4)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#3326b0" stroke-width="60" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 1.7)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="#7fe9ff" stroke-width="66" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" filter="url(#__ID__glow)"/><path d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="url(#__ID__rimlight)" stroke-width="64" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/><path class="wl-face" d="M144 182 L202 336 L256 230 L310 336 L368 182" fill="none" stroke="url(#__ID__face)" stroke-width="60" stroke-linecap="round" stroke-linejoin="round"/><rect width="512" height="512" fill="#2b1a9c" opacity="0.55" mask="url(#__ID__lo)"/><rect width="512" height="512" fill="#effdff" opacity="0.95" mask="url(#__ID__hi)"/><rect class="wl-shine" x="-120" y="140" width="70" height="240" fill="url(#__ID__shine)" clip-path="url(#__ID__wclip)"/></g></g><path d="M16 16 H496 V190 C 380 226, 132 226, 16 186 Z" fill="#fff" opacity="0.05"/></g><rect x="17" y="17" width="478" height="478" rx="111" fill="none" stroke="url(#__ID__rim)" stroke-width="3"/><rect x="34" y="34" width="444" height="444" rx="96" fill="none" stroke="#cfe8ff" stroke-opacity="0.12" stroke-width="2"/>`;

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

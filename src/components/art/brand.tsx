import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/**
 * The mark's artwork in a 64 × 64 box, shared by the emblem, the favicon and install icons.
 * Dawn over calm water: the last stars fading from a deep night sky that warms to rose and amber at the horizon,
 * a polished pearl W standing on it and mirrored in the sea, and the morning sun with its halo and glitter path,
 * under a glass sheen. Wisdom at dawn: Wisdawn.
 */
export function markParts(id: string) {
  return {
    defs: (
      <>
        {/* night sky warming to dawn at the horizon */}
        <linearGradient id={`${id}bg`} x1="0" y1="2" x2="0" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#070d3d" />
          <stop offset="0.45" stopColor="#16228a" />
          <stop offset="0.78" stopColor="#3b3fc2" />
          <stop offset="0.92" stopColor="#7c6cd8" />
          <stop offset="1" stopColor="#ffb07a" />
        </linearGradient>
        <radialGradient id={`${id}halo`} cx="50" cy="14" r="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.6" />
          <stop offset="0.22" stopColor="#ffc070" stopOpacity="0.22" />
          <stop offset="0.6" stopColor="#8fa0ff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#8fa0ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}bloom`} cx="40" cy="44" r="30" gradientTransform="matrix(1 0 0 0.28 0 31.7)" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffd7a0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff9f7a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}sea`} x1="0" y1="44" x2="0" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4a4fc9" />
          <stop offset="0.35" stopColor="#1f2b97" />
          <stop offset="1" stopColor="#0a1150" />
        </linearGradient>
        <radialGradient id={`${id}sun`} cx="48.6" cy="12.2" r="6.2" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.35" stopColor="#ffe08a" />
          <stop offset="0.75" stopColor="#ffb534" />
          <stop offset="1" stopColor="#f28a1c" />
        </radialGradient>
        {/* the W as polished pearl: bright face, cooler underside */}
        <linearGradient id={`${id}w`} x1="0" y1="21" x2="0" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eef1ff" />
          <stop offset="1" stopColor="#c9d1ff" />
        </linearGradient>
        <linearGradient id={`${id}refl`} x1="0" y1="45" x2="0" y2="61" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.34" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}sheen`} x1="0" y1="2" x2="0" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="0.7" stopColor="#ffffff" stopOpacity="0.03" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}rim`} x1="0" y1="2" x2="0" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.2" />
        </linearGradient>
        <clipPath id={`${id}clip`}>
          <rect x="2" y="2" width="60" height="60" rx="14.5" />
        </clipPath>
      </>
    ),
    body: (
      <>
        <rect x="2" y="2" width="60" height="60" rx="14.5" fill={`url(#${id}bg)`} />
        <g clipPath={`url(#${id}clip)`}>
          {/* last stars of the night */}
          <g fill="#ffffff">
            <circle cx="9" cy="9" r="0.55" opacity="0.8" />
            <circle cx="17" cy="6.5" r="0.4" opacity="0.6" />
            <circle cx="26" cy="11" r="0.45" opacity="0.55" />
            <circle cx="12.5" cy="15.5" r="0.35" opacity="0.5" />
            <circle cx="34" cy="6" r="0.35" opacity="0.45" />
          </g>
          <circle cx="50" cy="14" r="22" fill={`url(#${id}halo)`} />
          <rect x="2" y="30" width="60" height="16" fill={`url(#${id}bloom)`} />
          <rect x="2" y="44" width="60" height="18" fill={`url(#${id}sea)`} />
          <path d="M2 44H62" stroke="#ffe2bd" strokeOpacity="0.8" strokeWidth="0.6" />
          {/* the W mirrored in the water, fading with depth */}
          <path d="M14 60 L22.5 46 L32 55.4 L41.5 46 L50 60" fill="none" stroke={`url(#${id}refl)`} strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* the sun's glitter path */}
          <g fill="#ffd27a">
            <ellipse cx="49.6" cy="46.6" rx="4.6" ry="0.55" opacity="0.85" />
            <ellipse cx="49.2" cy="48.9" rx="3.6" ry="0.5" opacity="0.7" />
            <ellipse cx="50" cy="51.2" rx="2.8" ry="0.45" opacity="0.55" />
            <ellipse cx="49.4" cy="53.6" rx="2" ry="0.4" opacity="0.42" />
            <ellipse cx="50.2" cy="56.1" rx="1.3" ry="0.35" opacity="0.3" />
          </g>
          <g stroke="#ffffff" strokeOpacity="0.14" strokeWidth="0.5" strokeLinecap="round">
            <path d="M6 49.5h6M8 54.5h9M24 57h6M36 52.5h5M57 55h3" />
          </g>
          {/* soft shadow under the W, then the W, then its top highlight */}
          <path d="M14 24.4 L22.5 43.4 L32 30.4 L41.5 43.4 L50 24.4" fill="none" stroke="#050a33" strokeOpacity="0.35" strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 23 L22.5 42 L32 29 L41.5 42 L50 23" fill="none" stroke={`url(#${id}w)`} strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13.8 22.6 L21.6 39.8 M31.8 28.6 L39.6 39.4" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="0.8" strokeLinecap="round" />
          <circle cx="50" cy="13.6" r="4.9" fill={`url(#${id}sun)`} />
          <circle cx="50" cy="13.6" r="4.9" fill="none" stroke="#fff3c4" strokeOpacity="0.55" strokeWidth="0.5" />
          <ellipse cx="48.3" cy="11.6" rx="1.9" ry="1.2" fill="#ffffff" opacity="0.55" transform="rotate(-30 48.3 11.6)" />
          {/* glass sheen over the top of the tile */}
          <path d="M2 2 H62 V24 C44 30 22 31 2 27 Z" fill={`url(#${id}sheen)`} />
        </g>
        <rect x="2.4" y="2.4" width="59.2" height="59.2" rx="14.1" fill="none" stroke={`url(#${id}rim)`} strokeWidth="0.8" />
      </>
    ),
  };
}

/** The Wisdawn emblem: the sunlit W on a deep-blue tile. */
export function Emblem({ size = 48, className, glow = true }: { size?: number; className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, "");
  const m = markParts(id);
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("shrink-0 overflow-visible", className)} aria-hidden focusable="false">
      <defs>
        {m.defs}
        {glow ? (
          <filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#1c2a9e" floodOpacity="0.35" />
          </filter>
        ) : null}
      </defs>
      <g filter={glow ? `url(#${id}f)` : undefined}>{m.body}</g>
    </svg>
  );
}

/** App icon: the mark on a soft tile, used for install icons and the favicon. */
export function AppIcon({ size = 64, className }: { size?: number; className?: string }) {
  return <Emblem size={size} glow={false} className={className} />;
}

/** The wordmark, set in Bricolage Grotesque; the dot of the "i" is the rising sun. */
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

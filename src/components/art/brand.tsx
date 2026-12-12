import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/**
 * The mark's artwork in a 64 × 64 box, shared by the emblem, the favicon and install icons.
 * Dawn over calm water: a bold rounded W standing on the horizon and mirrored in the sea, with the morning sun, flat
 * and still, above its last stroke. Wisdom at dawn: Wisdawn.
 */
export function markParts(id: string) {
  return {
    defs: (
      <>
        <linearGradient id={`${id}bg`} x1="6" y1="2" x2="58" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0b1452" />
          <stop offset="0.55" stopColor="#1b2b9a" />
          <stop offset="1" stopColor="#2c48d8" />
        </linearGradient>
        <linearGradient id={`${id}dawn`} x1="0" y1="20" x2="0" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ff9f7a" stopOpacity="0" />
          <stop offset="1" stopColor="#ffb38a" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1="0" y1="44" x2="0" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2a3fb8" />
          <stop offset="1" stopColor="#101a66" />
        </linearGradient>
        <linearGradient id={`${id}sun`} x1="45" y1="9" x2="55" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffe7a0" />
          <stop offset="0.5" stopColor="#ffc43a" />
          <stop offset="1" stopColor="#f7961f" />
        </linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="22" x2="0" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6ebff" />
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
          <rect x="2" y="20" width="60" height="24" fill={`url(#${id}dawn)`} />
          <rect x="2" y="44" width="60" height="18" fill={`url(#${id}sea)`} />
          <path d="M2 44H62" stroke="#ffd9b0" strokeOpacity="0.55" strokeWidth="0.7" />
          {/* the W mirrored in the water */}
          <path d="M14 60 L22.5 46 L32 55.4 L41.5 46 L50 60" fill="none" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* the sun's path on the water */}
          <g stroke="#ffc94f" strokeLinecap="round" strokeOpacity="0.7">
            <path d="M46.5 47.5h7" strokeWidth="1.1" />
            <path d="M47.6 50.6h4.8" strokeWidth="0.9" />
            <path d="M48.6 53.5h2.8" strokeWidth="0.8" />
          </g>
          <g stroke="#ffffff" strokeOpacity="0.12" strokeWidth="0.6" strokeLinecap="round">
            <path d="M6 49.5h6M8 54.5h9M24 56.5h6M36 52h5M56 55h4" />
          </g>
          <path d="M14 23 L22.5 42 L32 29 L41.5 42 L50 23" fill="none" stroke={`url(#${id}w)`} strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="13.6" r="4.9" fill={`url(#${id}sun)`} />
          <path d="M47.4 11.6a3.6 3.6 0 0 1 3.4-1.9" stroke="#fff6d6" strokeOpacity="0.8" strokeWidth="0.9" strokeLinecap="round" fill="none" />
        </g>
        <rect x="2.5" y="2.5" width="59" height="59" rx="14" fill="none" stroke="#ffffff" strokeOpacity="0.16" />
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

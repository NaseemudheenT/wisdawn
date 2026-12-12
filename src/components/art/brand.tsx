import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/**
 * The mark's artwork in a 64 × 64 box, shared by the emblem, the favicon and install icons.
 * A bold rounded W with the morning sun just above its last stroke: Wisdawn.
 */
export function markParts(id: string) {
  return {
    defs: (
      <>
        <linearGradient id={`${id}bg`} x1="8" y1="2" x2="56" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#121c6e" />
          <stop offset="0.55" stopColor="#2234b8" />
          <stop offset="1" stopColor="#3552f0" />
        </linearGradient>
        <radialGradient id={`${id}sun`} cx="48.6" cy="12.4" r="6.4" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="0.55" stopColor="#ffc43a" />
          <stop offset="1" stopColor="#ff8f1f" />
        </radialGradient>
        <linearGradient id={`${id}shine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}clip`}>
          <rect x="2" y="2" width="60" height="60" rx="15" />
        </clipPath>
      </>
    ),
    body: (
      <>
        <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${id}bg)`} />
        <g clipPath={`url(#${id}clip)`}>
          <path d="M2 2H62V26C42 32 22 32 2 26Z" fill={`url(#${id}shine)`} />
          <circle cx="50" cy="13.8" r="8.5" fill="#ffc43a" opacity="0.22" />
          <path d="M14 25 L22.5 45 L32 31 L41.5 45 L50 25" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="13.8" r="5.2" fill={`url(#${id}sun)`} />
        </g>
        <rect x="2.5" y="2.5" width="59" height="59" rx="14.5" fill="none" stroke="#ffffff" strokeOpacity="0.18" />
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
        <span className="absolute left-1/2 top-[0.05em] size-[0.2em] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_40%_35%,#fff1b8,#ffc43a_60%,#ff8f1f)]" />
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

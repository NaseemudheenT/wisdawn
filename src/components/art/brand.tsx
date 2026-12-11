import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/** The mark's artwork in a 64 × 64 box, shared by the emblem, the favicon and install icons. */
export function markParts(id: string) {
  return {
    defs: (
      <>
        <linearGradient id={`${id}bg`} x1="6" y1="2" x2="58" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2a2fe8" />
          <stop offset="0.55" stopColor="#3d5cff" />
          <stop offset="1" stopColor="#1fb0ff" />
        </linearGradient>
        <radialGradient id={`${id}sun`} cx="29" cy="22" r="17" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff4b8" />
          <stop offset="0.5" stopColor="#ffd23f" />
          <stop offset="1" stopColor="#ff9f1c" />
        </radialGradient>
        <linearGradient id={`${id}pg`} x1="0" y1="38" x2="0" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e4eaff" />
        </linearGradient>
        <linearGradient id={`${id}shine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}clip`}>
          <rect x="2" y="2" width="60" height="60" rx="16" />
        </clipPath>
      </>
    ),
    body: (
      <>
        <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${id}bg)`} />
        <g clipPath={`url(#${id}clip)`}>
          <path d="M2 2 H62 V24 C44 30 20 30 2 22 Z" fill={`url(#${id}shine)`} />
          {/* A happy sun rising out of an open book */}
          <g stroke="#ffd23f" strokeWidth="3" strokeLinecap="round" opacity="0.95">
            <path d="M32 6.5 V10.5" />
            <path d="M17.5 12 L20.3 14.8" />
            <path d="M46.5 12 L43.7 14.8" />
            <path d="M10.5 26 H14.5" />
            <path d="M53.5 26 H49.5" />
          </g>
          <circle cx="32" cy="31" r="13.5" fill={`url(#${id}sun)`} />
          <path d="M25.6 29.2 Q27.6 26.6 29.6 29.2 M34.4 29.2 Q36.4 26.6 38.4 29.2" stroke="#7a3a10" strokeWidth="1.9" fill="none" strokeLinecap="round" />
          <path d="M27.6 33.6 Q32 38 36.4 33.6" stroke="#7a3a10" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="24.4" cy="33.4" r="2" fill="#ff8a3c" opacity="0.55" />
          <circle cx="39.6" cy="33.4" r="2" fill="#ff8a3c" opacity="0.55" />
          <path d="M7 43 C15 38.6 24 38.4 32 42.6 C40 38.4 49 38.6 57 43 V55.5 C49 51 40 51 32 55.2 C24 51 15 51 7 55.5 Z" fill="#141a8a" opacity="0.35" transform="translate(0 2.4)" />
          <path d="M7 43 C15 38.6 24 38.4 32 42.6 V55.2 C24 51 15 51 7 55.5 Z" fill={`url(#${id}pg)`} />
          <path d="M57 43 C49 38.6 40 38.4 32 42.6 V55.2 C40 51 49 51 57 55.5 Z" fill={`url(#${id}pg)`} />
          <path d="M32 42.6 V55.2" stroke="#a9b8ff" strokeWidth="1.1" />
          <path d="M12 46 C17 43.6 22 43.4 27 45 M37 45 C42 43.4 47 43.6 52 46" stroke="#c3ceff" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </g>
        <rect x="2.5" y="2.5" width="59" height="59" rx="15.5" fill="none" stroke="#ffffff" strokeOpacity="0.25" />
      </>
    ),
  };
}

/**
 * The Wisdawn mark: a happy sun rising out of an open book, on an electric-blue tile.
 * Wisdom and dawn, for learners everywhere: every day a page turns and something new rises.
 */
export function Emblem({ size = 48, className, glow = true }: { size?: number; className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, "");
  const m = markParts(id);
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("shrink-0 overflow-visible", className)} aria-hidden focusable="false">
      <defs>
        {m.defs}
        {glow ? (
          <filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#3d5cff" floodOpacity="0.45" />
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

/** Lowercase rounded wordmark; the dot of the "i" is a small rising sun. */
export function Wordmark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-baseline font-display font-[700] lowercase leading-none tracking-[-0.035em] text-[#2a33c8] dark:text-white", className)}
      style={{ fontSize: size }}
      aria-label={brand.name}
    >
      <span aria-hidden>w</span>
      <span aria-hidden className="relative">
        {"\u0131"}
        <span className="absolute left-1/2 top-[0.02em] size-[0.24em] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_40%_35%,#fff6c9,#ffd23f_55%,#ffa51c)] shadow-[0_0_0.18em_0.04em_rgb(255_200_60/0.75)]" />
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

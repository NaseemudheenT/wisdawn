import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/** The mark's artwork in a 64 × 64 box, shared by the emblem, the favicon and install icons. */
export function markParts(id: string) {
  return {
    defs: (
      <>
        <linearGradient id={`${id}bg`} x1="6" y1="2" x2="58" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4a3cff" />
          <stop offset="0.55" stopColor="#2f5bff" />
          <stop offset="1" stopColor="#0d8fe8" />
        </linearGradient>
        <linearGradient id={`${id}sun`} x1="0" y1="18" x2="0" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff3b8" />
          <stop offset="0.5" stopColor="#ffcf3f" />
          <stop offset="1" stopColor="#ffa21a" />
        </linearGradient>
        <linearGradient id={`${id}page`} x1="0" y1="36" x2="0" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6ecff" />
        </linearGradient>
        <linearGradient id={`${id}shine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </>
    ),
    body: (
      <>
        <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${id}bg)`} />
        <path d="M18 2 H46 C55 2 62 9 62 18 V24 C46 28 18 28 2 22 V18 C2 9 9 2 18 2 Z" fill={`url(#${id}shine)`} />
        {/* The sun rising out of an open book: learning that begins every morning. */}
        <g stroke={`url(#${id}sun)`} strokeWidth="2.8" strokeLinecap="round">
          <line x1="32" y1="10.5" x2="32" y2="14.5" />
          <line x1="19.5" y1="16" x2="22.3" y2="18.8" />
          <line x1="44.5" y1="16" x2="41.7" y2="18.8" />
          <line x1="14.5" y1="28" x2="18.5" y2="28" />
          <line x1="49.5" y1="28" x2="45.5" y2="28" />
        </g>
        <circle cx="32" cy="31" r="10" fill={`url(#${id}sun)`} />
        <path d="M9.5 41.5 C17 36.8 25 36.6 32 40.6 C39 36.6 47 36.8 54.5 41.5 V53 C47 48.6 39 48.6 32 52.6 C25 48.6 17 48.6 9.5 53 Z" fill="#1c2a9e" opacity="0.35" transform="translate(0 2.2)" />
        <path d="M9.5 41.5 C17 36.8 25 36.6 32 40.6 V52.6 C25 48.6 17 48.6 9.5 53 Z" fill={`url(#${id}page)`} />
        <path d="M54.5 41.5 C47 36.8 39 36.6 32 40.6 V52.6 C39 48.6 47 48.6 54.5 53 Z" fill={`url(#${id}page)`} />
        <path d="M32 40.6 V52.6" stroke="#9fb2ff" strokeWidth="1" />
        <rect x="2.5" y="2.5" width="59" height="59" rx="15.5" fill="none" stroke="#ffffff" strokeOpacity="0.22" />
      </>
    ),
  };
}

/**
 * The Wisdawn mark: a sun rising out of an open book, on an electric-blue tile.
 * Wisdom and dawn: every day a page turns and something new rises.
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
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#2f5bff" floodOpacity="0.45" />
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

/** Lowercase rounded wordmark, solid colour so it reads crisply at every size. */
export function Wordmark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn("font-display font-[700] lowercase leading-none tracking-[-0.035em] text-[#2a3bd8] dark:text-white", className)}
      style={{ fontSize: size }}
    >
      {brand.name}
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

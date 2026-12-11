import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/**
 * The Wisdawn mark: dawn over still water. A sun rises on the horizon inside a
 * round badge, the last star of the night still shining above it and the light
 * reflected below. Night turning into day, every day: learning that rises with you.
 */
export function Emblem({ size = 48, className, glow = true }: { size?: number; className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("shrink-0 overflow-visible", className)} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="4" x2="0" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#24137a" />
          <stop offset="0.45" stopColor="#5a2fe0" />
          <stop offset="0.8" stopColor="#2f8cff" />
          <stop offset="1" stopColor="#ff8a6a" />
        </linearGradient>
        <linearGradient id={`${id}sun`} x1="0" y1="22" x2="0" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff7cc" />
          <stop offset="0.5" stopColor="#ffd45a" />
          <stop offset="1" stopColor="#ff9a2e" />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1="0" y1="40" x2="0" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3b22b8" />
          <stop offset="1" stopColor="#170c55" />
        </linearGradient>
        <radialGradient id={`${id}glow`} cx="32" cy="40" r="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffd45a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffd45a" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <circle cx="32" cy="32" r="29" />
        </clipPath>
        {glow ? (
          <filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#6a35f0" floodOpacity="0.5" />
          </filter>
        ) : null}
      </defs>
      <g filter={glow ? `url(#${id}f)` : undefined}>
        <g clipPath={`url(#${id}c)`}>
          <rect x="0" y="0" width="64" height="41" fill={`url(#${id}sky)`} />
          <circle cx="32" cy="40" r="22" fill={`url(#${id}glow)`} />
          <path d="M18 40 A14 14 0 0 1 46 40 Z" fill={`url(#${id}sun)`} />
          <rect x="0" y="40" width="64" height="24" fill={`url(#${id}sea)`} />
          <g stroke="#ffd45a" strokeLinecap="round">
            <line x1="21" y1="44.5" x2="43" y2="44.5" strokeWidth="2.4" opacity="0.95" />
            <line x1="25" y1="49.5" x2="39" y2="49.5" strokeWidth="2.2" opacity="0.7" />
            <line x1="28.5" y1="54.5" x2="35.5" y2="54.5" strokeWidth="2" opacity="0.45" />
          </g>
          <path d="M17 13.5 L18.2 17 L21.7 18.2 L18.2 19.4 L17 22.9 L15.8 19.4 L12.3 18.2 L15.8 17 Z" fill="#ffffff" />
          <circle cx="25.5" cy="11" r="1" fill="#ffffff" opacity="0.8" />
          <circle cx="44" cy="15" r="0.9" fill="#ffffff" opacity="0.6" />
        </g>
        <circle cx="32" cy="32" r="29" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/** App icon: the mark on a soft tile, used for install icons and the favicon. */
export function AppIcon({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <span className={cn("inline-grid shrink-0 place-items-center rounded-[28%] bg-[#120a3d]", className)} style={{ width: size, height: size }} aria-hidden>
      <Emblem size={size * 0.8} glow={false} />
    </span>
  );
}

/** Lowercase rounded wordmark, solid colour so it reads crisply at every size. */
export function Wordmark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn("font-display font-[700] lowercase leading-none tracking-[-0.03em] text-[#3b22c9] dark:text-white", className)}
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

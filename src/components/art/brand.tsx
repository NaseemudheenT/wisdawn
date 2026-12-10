import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/**
 * Proverba emblem: an open book whose pages lift like wings, with a guiding
 * star above it. Learning that takes off. Original artwork.
 */
export function Emblem({ size = 48, className, glow = true }: { size?: number; className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("shrink-0 overflow-visible", className)} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}l`} x1="4" y1="18" x2="32" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#b48cff" />
          <stop offset="1" stopColor="#6a4dff" />
        </linearGradient>
        <linearGradient id={`${id}r`} x1="60" y1="18" x2="32" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5fb8ff" />
          <stop offset="1" stopColor="#4a5cff" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="32" y1="0" x2="32" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="1" stopColor="#ffb42e" />
        </linearGradient>
        <filter id={`${id}g`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={glow ? `url(#${id}g)` : undefined}>
        {/* back pages */}
        <path d="M32 50 C24 43 13 41 5 43 L4 22 C13 20 24 22 32 30 Z" fill="#3b2ba8" opacity="0.85" />
        <path d="M32 50 C40 43 51 41 59 43 L60 22 C51 20 40 22 32 30 Z" fill="#23409e" opacity="0.85" />
        {/* front pages */}
        <path d="M32 47 C24 39.5 13 37.5 6 39.5 L6 19.5 C14 17.5 24 19.5 32 27 Z" fill={`url(#${id}l)`} />
        <path d="M32 47 C40 39.5 51 37.5 58 39.5 L58 19.5 C50 17.5 40 19.5 32 27 Z" fill={`url(#${id}r)`} />
        {/* page lines */}
        <path d="M11 26.5 C17 25.8 22.5 27 27 30.5 M11 32 C17 31.3 22.5 32.5 27 36" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <path d="M53 26.5 C47 25.8 41.5 27 37 30.5 M53 32 C47 31.3 41.5 32.5 37 36" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <path d="M32 27 L32 47" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.4" />
        {/* star */}
        <path d="M32 2 L34.6 9.4 L42 12 L34.6 14.6 L32 22 L29.4 14.6 L22 12 L29.4 9.4 Z" fill={`url(#${id}s)`} />
        <circle cx="32" cy="12" r="1.8" fill="#fff" />
      </g>
    </svg>
  );
}

/** App icon: the emblem on a deep tile with a lit edge. */
export function AppIcon({ size = 64, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1d1660" />
          <stop offset="1" stopColor="#0a0b2c" />
        </linearGradient>
        <linearGradient id={`${id}edge`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#a98bff" />
          <stop offset="1" stopColor="#3c6cf2" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="62" height="62" rx="16" fill={`url(#${id}bg)`} stroke={`url(#${id}edge)`} strokeWidth="1.5" />
      <g transform="translate(8 8) scale(0.75)">
        <Emblem size={64} glow />
      </g>
    </svg>
  );
}

export function Wordmark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span className={cn("text-gradient font-display font-[700] leading-none tracking-[-0.025em]", className)} style={{ fontSize: size }}>
      {brand.name}
    </span>
  );
}

export function BrandLockup({ size = 36, className, stacked }: { size?: number; className?: string; stacked?: boolean }) {
  return (
    <span className={cn("inline-flex items-center", stacked ? "flex-col gap-3" : "gap-2.5", className)}>
      <Emblem size={size} />
      <Wordmark size={size * (stacked ? 1.2 : 0.66)} />
    </span>
  );
}

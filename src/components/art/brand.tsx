import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/**
 * The Englora mark: a speech bubble with a bold rounded E inside and a gold
 * spark at its corner. Speaking English, lit up. Chunky base edge gives it a
 * tactile, pressable look in the same family as the app's buttons.
 */
export function Emblem({ size = 48, className, glow = true }: { size?: number; className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, "");
  const bubble =
    "M22 5 H42 A17 17 0 0 1 59 22 V33 A17 17 0 0 1 42 50 H28 L15.5 59 V49 A17 17 0 0 1 5 33 V22 A17 17 0 0 1 22 5 Z";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("shrink-0 overflow-visible", className)} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}f`} x1="6" y1="4" x2="58" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#9a6bff" />
          <stop offset="0.55" stopColor="#6a4dff" />
          <stop offset="1" stopColor="#3f7bff" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="52" y1="0" x2="60" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff2a8" />
          <stop offset="1" stopColor="#ffb21f" />
        </linearGradient>
        <linearGradient id={`${id}h`} x1="32" y1="5" x2="32" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {glow ? (
          <filter id={`${id}g`} x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#6a4dff" floodOpacity="0.55" />
          </filter>
        ) : null}
      </defs>
      <g filter={glow ? `url(#${id}g)` : undefined}>
        {/* base edge for depth */}
        <path d={bubble} fill="#3523b8" transform="translate(0 3.2)" />
        <path d={bubble} fill={`url(#${id}f)`} />
        <path d="M22 5 H42 A17 17 0 0 1 58.6 18.5 C46 23 22 24 5.4 18.5 A17 17 0 0 1 22 5 Z" fill={`url(#${id}h)`} />
        {/* the E */}
        <g fill="#fff">
          <rect x="21" y="15.5" width="7" height="25" rx="3.5" />
          <rect x="21" y="15.5" width="22" height="7" rx="3.5" />
          <rect x="21" y="24.5" width="17" height="7" rx="3.5" />
          <rect x="21" y="33.5" width="22" height="7" rx="3.5" />
        </g>
        {/* spark */}
        <path d="M54 -1 L56.3 5.7 L63 8 L56.3 10.3 L54 17 L51.7 10.3 L45 8 L51.7 5.7 Z" fill={`url(#${id}s)`} stroke="#fff" strokeOpacity="0.6" strokeWidth="0.8" />
      </g>
    </svg>
  );
}

/** App icon: the mark on a soft tile, used for install icons and the favicon. */
export function AppIcon({ size = 64, className }: { size?: number; className?: string }) {
  return (
    <span className={cn("inline-grid shrink-0 place-items-center rounded-[28%] bg-elevated shadow-[inset_0_0_0_1px_var(--line)]", className)} style={{ width: size, height: size }} aria-hidden>
      <Emblem size={size * 0.72} glow={false} />
    </span>
  );
}

/** Lowercase rounded wordmark, solid colour so it reads crisply at every size. */
export function Wordmark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span
      className={cn("font-display font-[700] lowercase leading-none tracking-[-0.03em] text-[#4b2fe0] dark:text-white", className)}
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

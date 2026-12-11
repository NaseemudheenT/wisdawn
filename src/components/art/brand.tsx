import { useId } from "react";
import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/**
 * The Wisdawn mark: a sun rising behind a W-shaped horizon, on a dawn-sky tile.
 * Wisdom + dawn: learning that rises with you every day.
 */
export function Emblem({ size = 48, className, glow = true }: { size?: number; className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, "");
  const horizon = "M7 37 L19.5 50.5 L32 37 L44.5 50.5 L57 37";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("shrink-0 overflow-visible", className)} aria-hidden focusable="false">
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="2" x2="0" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4326d9" />
          <stop offset="0.5" stopColor="#8a3ff5" />
          <stop offset="0.78" stopColor="#f0679a" />
          <stop offset="1" stopColor="#ff9f4a" />
        </linearGradient>
        <radialGradient id={`${id}sun`} cx="32" cy="31" r="13" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fffbe0" />
          <stop offset="0.55" stopColor="#ffd34d" />
          <stop offset="1" stopColor="#ffa41f" />
        </radialGradient>
        <linearGradient id={`${id}land`} x1="0" y1="37" x2="0" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2c1896" />
          <stop offset="1" stopColor="#1a0f5e" />
        </linearGradient>
        <clipPath id={`${id}tile`}>
          <rect x="2" y="2" width="60" height="60" rx="18" />
        </clipPath>
        {glow ? (
          <filter id={`${id}g`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#7b3ff2" floodOpacity="0.5" />
          </filter>
        ) : null}
      </defs>
      <g filter={glow ? `url(#${id}g)` : undefined}>
        <g clipPath={`url(#${id}tile)`}>
          <rect x="2" y="2" width="60" height="60" fill={`url(#${id}sky)`} />
          <circle cx="32" cy="31" r="20" fill="#ffd34d" opacity="0.22" />
          <g stroke="#ffe27a" strokeWidth="2.6" strokeLinecap="round" opacity="0.95">
            {[-150, -120, -90, -60, -30].map((a) => {
              const r = (a * Math.PI) / 180;
              return <line key={a} x1={32 + Math.cos(r) * 16.5} y1={31 + Math.sin(r) * 16.5} x2={32 + Math.cos(r) * 21.5} y2={31 + Math.sin(r) * 21.5} />;
            })}
          </g>
          <circle cx="32" cy="31" r="12" fill={`url(#${id}sun)`} />
          <path d={`${horizon} L57 64 L7 64 Z`} fill={`url(#${id}land)`} />
          <path d="M2 37 H7 M57 37 H62" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" opacity="0.0" />
        </g>
        <path d={horizon} fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="2.5" y="2.5" width="59" height="59" rx="17.5" fill="none" stroke="#fff" strokeOpacity="0.25" />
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

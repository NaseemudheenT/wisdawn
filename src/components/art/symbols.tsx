import { useId } from "react";
import { cn } from "@/lib/cn";

/**
 * Wisdawn's own symbols for its three numbers.
 * Credit: a gold coin struck with the dawn (a sun rising over the horizon).
 * Streak: a flame with the morning sun inside it, one more day kept alight.
 * XP: a four-point spark, the light you gain with every answer.
 */
export function CreditIcon({ className, title }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" className={cn("size-5 shrink-0", className)} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id={`${id}r`} x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="0.5" stopColor="#ffbe2e" />
          <stop offset="1" stopColor="#e88a0c" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="4" x2="0" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2a3fd0" />
          <stop offset="1" stopColor="#141d72" />
        </linearGradient>
        <clipPath id={`${id}h`}>
          <rect x="0" y="0" width="24" height="14.6" />
        </clipPath>
      </defs>
      <circle cx="12" cy="12" r="11" fill={`url(#${id}r)`} />
      <circle cx="12" cy="12" r="8.1" fill={`url(#${id}f)`} />
      <circle cx="12" cy="14.6" r="4.3" fill="#ffc43a" clipPath={`url(#${id}h)`} />
      <path d="M6.6 14.9 H17.4" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8.6 17.6 H15.4" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M5 8.6 A7.8 7.8 0 0 1 9.4 4.6" stroke="#fff6d6" strokeOpacity="0.85" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function StreakIcon({ className, lit = true }: { className?: string; lit?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" className={cn("size-5 shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}g`} x1="12" y1="2" x2="12" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={lit ? "#ffb347" : "#b8bfd6"} />
          <stop offset="1" stopColor={lit ? "#ff5a1f" : "#8a93b0"} />
        </linearGradient>
      </defs>
      <path d="M12 1.8 C13.2 5.6 18.8 8.4 18.8 14.4 A6.8 6.8 0 0 1 5.2 14.4 C5.2 11.2 7 9.4 8.4 8 C8.6 10 9.6 11 10.6 11.4 C10 8 10.8 4.6 12 1.8 Z" fill={`url(#${id}g)`} />
      <circle cx="12" cy="15.4" r="3.4" fill={lit ? "#fff3c4" : "#e6e9f4"} />
      <path d="M7.6 19.1 H16.4" stroke={lit ? "#ff7a2e" : "#8a93b0"} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export function XpIcon({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 24 24" className={cn("size-5 shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}x`} x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffe26a" />
          <stop offset="1" stopColor="#f5a40c" />
        </linearGradient>
      </defs>
      <path d="M10.4 2.6 Q11.2 9 17.8 10.2 Q11.2 11.4 10.4 17.8 Q9.6 11.4 3 10.2 Q9.6 9 10.4 2.6 Z" fill={`url(#${id}x)`} />
      <path d="M18 14 Q18.4 17 21.2 17.6 Q18.4 18.2 18 21.2 Q17.6 18.2 14.8 17.6 Q17.6 17 18 14 Z" fill="#ffc43a" />
    </svg>
  );
}

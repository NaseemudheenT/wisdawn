import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";

/**
 * The mark: a lowercase p whose bowl is a speech bubble, on an ink tile,
 * underlined by a highlighter stroke. Speaking + writing + learning.
 */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={cn("shrink-0", className)}
      aria-hidden
      focusable="false"
    >
      <rect width="40" height="40" rx="11" fill="var(--ink)" />
      <rect x="9" y="29" width="22" height="5" rx="2.5" fill="var(--hl)" />
      <path
        d="M14.5 33V14.8c0-3.9 3.1-7 7-7s7 3.1 7 7-3.1 7-7 7h-3.2l-3.8 3"
        fill="none"
        stroke="var(--on-ink)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ size = 32, className, wordmark = true }: { size?: number; className?: string; wordmark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      {wordmark ? (
        <span
          className="font-display font-[750] leading-none tracking-[-0.03em] text-fg"
          style={{ fontSize: size * 0.72, fontStretch: "92%" }}
        >
          {brand.name.toLowerCase()}
        </span>
      ) : (
        <span className="sr-only">{brand.name}</span>
      )}
    </span>
  );
}

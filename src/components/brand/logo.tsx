import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";
import { Emblem, Wordmark } from "@/components/art/brand";

/** Brand mark: a speech bubble with a rounded E and a gold spark. */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return <Emblem size={size} className={className} />;
}

export function Logo({ size = 32, className, wordmark = true }: { size?: number; className?: string; wordmark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Emblem size={size * 1.15} />
      {wordmark ? <Wordmark size={size * 0.85} /> : <span className="sr-only">{brand.name}</span>}
    </span>
  );
}

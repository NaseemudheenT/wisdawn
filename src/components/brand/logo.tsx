import { cn } from "@/lib/cn";
import { brand } from "@/lib/brand";
import { Emblem, Wordmark } from "@/components/art/brand";

/** Brand mark. The emblem is an open book lifting like wings under a guiding star. */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return <Emblem size={size} className={className} />;
}

export function Logo({ size = 32, className, wordmark = true }: { size?: number; className?: string; wordmark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Emblem size={size * 1.15} />
      {wordmark ? <Wordmark size={size * 0.72} /> : <span className="sr-only">{brand.name}</span>}
    </span>
  );
}

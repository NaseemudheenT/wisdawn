import { useId } from "react";
import { cn } from "@/lib/cn";

/**
 * A living streak flame: three layered tongues of fire flicker at different
 * speeds, with a warm glow and sparks rising. Unlit, it is a cold grey flame.
 */
export function Flame({ size = 48, lit = true, className }: { size?: number; lit?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <span className={cn("relative inline-block shrink-0", className)} style={{ width: size * 0.8, height: size }} aria-hidden>
      {lit ? <span className="flame-glow" /> : null}
      <svg viewBox="0 0 100 125" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <linearGradient id={`${id}o`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={lit ? "#ff3b1f" : "#6b6f8f"} />
            <stop offset="0.55" stopColor={lit ? "#ff7a1a" : "#8a8eab"} />
            <stop offset="1" stopColor={lit ? "#ffb128" : "#a6aac4"} />
          </linearGradient>
          <linearGradient id={`${id}m`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={lit ? "#ff8c1f" : "#9a9eb8"} />
            <stop offset="1" stopColor={lit ? "#ffd84a" : "#c2c5d9"} />
          </linearGradient>
          <linearGradient id={`${id}c`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={lit ? "#ffe680" : "#d7d9e6"} />
            <stop offset="1" stopColor={lit ? "#fffbe6" : "#eceef6"} />
          </linearGradient>
        </defs>
        <g className={lit ? "flame-outer" : undefined}>
          <path d="M50 3 C59 26 84 41 86 71 C88 100 69 122 50 122 C29 122 12 103 14 76 C16 55 29 48 34 31 C40 44 44 49 47 51 C47 33 44 19 50 3 Z" fill={`url(#${id}o)`} />
        </g>
        <g className={lit ? "flame-mid" : undefined}>
          <path d="M53 38 C60 55 74 66 74 85 C74 106 63 118 50 118 C36 118 27 106 28 89 C30 74 39 69 41 58 C45 67 48 70 50 70 C50 57 48 49 53 38 Z" fill={`url(#${id}m)`} />
        </g>
        <g className={lit ? "flame-core" : undefined}>
          <path d="M50 69 C57 80 63 88 63 99 C63 111 57 117 50 117 C42 117 37 111 37 102 C37 92 43 88 45 81 C47 85 49 86 50 86 C50 79 49 75 50 69 Z" fill={`url(#${id}c)`} />
        </g>
      </svg>
      {lit ? (
        <>
          <span className="flame-spark" style={{ left: "42%", ["--sx" as string]: "-8px", animationDelay: "0s" }} />
          <span className="flame-spark" style={{ left: "58%", ["--sx" as string]: "10px", animationDelay: "0.55s" }} />
          <span className="flame-spark" style={{ left: "50%", ["--sx" as string]: "2px", animationDelay: "1.1s" }} />
        </>
      ) : null}
    </span>
  );
}

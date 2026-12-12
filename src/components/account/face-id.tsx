"use client";

import { cn } from "@/lib/cn";

export type FaceState = "idle" | "scanning" | "success" | "error";

/** A Face ID style glyph: the frame breathes while it scans, then turns into a tick (or shakes). */
export function FaceIdGlyph({ state, size = 96 }: { state: FaceState; size?: number }) {
  const ok = state === "success";
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={cn("faceid", `faceid-${state}`)} aria-hidden>
      <g fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="faceid-frame">
        <path d="M8 30 V20 A12 12 0 0 1 20 8 H30" />
        <path d="M70 8 H80 A12 12 0 0 1 92 20 V30" />
        <path d="M92 70 V80 A12 12 0 0 1 80 92 H70" />
        <path d="M30 92 H20 A12 12 0 0 1 8 80 V70" />
      </g>
      {ok ? (
        <path d="M30 52 L44 66 L72 36" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="faceid-tick" />
      ) : (
        <g fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="faceid-face">
          <path d="M34 36 V44 M66 36 V44" />
          <path d="M52 36 V56 H47" />
          <path d="M36 68 Q50 78 64 68" />
        </g>
      )}
    </svg>
  );
}

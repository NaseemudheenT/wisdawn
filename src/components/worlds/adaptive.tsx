"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

/**
 * Keeps the 3D worlds smooth on every device: it watches the frame rate and lowers the rendering resolution when
 * frames get slow (and raises it again when there is room), between `min` and the quality preset's own maximum.
 * The scene looks the same; only its sharpness changes, so an iPad or an older laptop never stutters.
 */
export function AdaptiveResolution({ max, min = 0.5 }: { max: number; min?: number }) {
  const setDpr = useThree((s) => s.setDpr);
  const dpr = useRef(Math.min(max, typeof window === "undefined" ? 1 : window.devicePixelRatio || 1));
  const acc = useRef({ t: 0, n: 0, calm: 0 });
  useFrame((_, delta) => {
    const a = acc.current;
    a.t += Math.min(delta, 0.25);
    a.n += 1;
    if (a.t < 1.5) return;
    const fps = a.n / a.t;
    a.t = 0;
    a.n = 0;
    if (fps < 32 && dpr.current > min) {
      dpr.current = Math.max(min, +(dpr.current * 0.8).toFixed(2));
      setDpr(dpr.current);
      a.calm = 0;
    } else if (fps > 56 && dpr.current < max) {
      // Only climb back after a few calm seconds, so it doesn't flicker between sizes.
      a.calm += 1;
      if (a.calm >= 3) {
        dpr.current = Math.min(max, +(dpr.current * 1.15).toFixed(2));
        setDpr(dpr.current);
        a.calm = 0;
      }
    } else a.calm = 0;
  });
  return null;
}

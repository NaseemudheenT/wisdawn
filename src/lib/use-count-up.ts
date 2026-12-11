"use client";

import { useEffect, useState } from "react";

/** Animates a number from 0 (or `from`) up to `to`, easing out. */
export function useCountUp(to: number, { from = 0, duration = 1000, delay = 0 }: { from?: number; duration?: number; delay?: number } = {}) {
  const [value, setValue] = useState(from);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => setValue(to), 0);
      return () => window.clearTimeout(t);
    }
    let raf = 0;
    let start = 0;
    const step = (t: number) => {
      if (!start) start = t + delay;
      const p = Math.min(1, Math.max(0, (t - start) / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(from + (to - from) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, from, duration, delay]);
  return value;
}

"use client";

import { useEffect } from "react";

/**
 * Cards marked data-tilt lean very slightly toward the pointer. The sky and the city
 * never move with the mouse: the background stays still.
 * Turned off entirely when the person prefers reduced motion.
 */
export function MotionLayer() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;
    let frame = 0;
    let last: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-tilt]") ?? null;
        if (last && last !== el) {
          last.style.setProperty("--rx", "0deg");
          last.style.setProperty("--ry", "0deg");
        }
        if (el) {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          const strength = (Number(el.dataset.tilt) || 8) * 0.4;
          el.style.setProperty("--ry", `${(x * strength).toFixed(2)}deg`);
          el.style.setProperty("--rx", `${(-y * strength).toFixed(2)}deg`);
        }
        last = el;
      });
    };
    const onLeave = () => {
      if (last) {
        last.style.setProperty("--rx", "0deg");
        last.style.setProperty("--ry", "0deg");
        last = null;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return null;
}

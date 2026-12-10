"use client";

import { useEffect } from "react";

/**
 * One global listener gives the whole app its live 3D feel:
 * - sets --px/--py (pointer position, -0.5…0.5) for parallax layers
 * - tilts any element marked data-tilt toward the pointer
 * Turned off entirely when the person prefers reduced motion.
 */
export function MotionLayer() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;
    const root = document.documentElement;
    let frame = 0;
    let last: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        root.style.setProperty("--px", (e.clientX / window.innerWidth - 0.5).toFixed(3));
        root.style.setProperty("--py", (e.clientY / window.innerHeight - 0.5).toFixed(3));
        const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-tilt]") ?? null;
        if (last && last !== el) {
          last.style.setProperty("--rx", "0deg");
          last.style.setProperty("--ry", "0deg");
        }
        if (el) {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          const strength = Number(el.dataset.tilt) || 8;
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

"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * The owner console's hologram layer, in Wisdawn's own colours. Every tile, button, tab and row reacts to a touch with a flash: an
 * iridescent edge traces the shape, a scan line passes over it, a light grid appears and a ripple spreads from the
 * finger. Number tiles also tilt toward the pointer. The flash is drawn in its own layer above the page (never
 * inside the touched element), so it cannot change any layout or block a tap. Reduced motion turns it into a short
 * glow with no movement.
 */
type Flash = { id: number; x: number; y: number; w: number; h: number; r: string; px: number; py: number };
const TARGET = ".oc-tile, .glass, button, [role=tab], a, tr, input, select, textarea, label";

export function HoloLayer({ children, className }: { children: ReactNode; className?: string }) {
  const [flashes, setFlashes] = useState<Flash[]>([]);
  const seq = useRef(0);
  const root = useRef<HTMLDivElement>(null);

  const down = useCallback((e: React.PointerEvent) => {
    const start = e.target as HTMLElement | null;
    const el = start?.closest<HTMLElement>(TARGET);
    if (!el || !root.current?.contains(el)) return;
    const b = el.getBoundingClientRect();
    if (b.width < 8 || b.height < 8) return;
    const id = ++seq.current;
    const f: Flash = { id, x: b.left, y: b.top, w: b.width, h: b.height, r: getComputedStyle(el).borderRadius || "16px", px: e.clientX - b.left, py: e.clientY - b.top };
    setFlashes((list) => [...list.slice(-3), f]);
    window.setTimeout(() => setFlashes((list) => list.filter((x) => x.id !== id)), 950);
  }, []);

  // Number tiles lean toward the pointer and catch the light where it is.
  const move = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const tile = (e.target as HTMLElement | null)?.closest<HTMLElement>(".oc-tile");
    if (!tile) return;
    const b = tile.getBoundingClientRect();
    const mx = (e.clientX - b.left) / b.width;
    const my = (e.clientY - b.top) / b.height;
    tile.style.setProperty("--mx", `${(mx * 100).toFixed(1)}%`);
    tile.style.setProperty("--my", `${(my * 100).toFixed(1)}%`);
    tile.style.setProperty("--rx", `${((0.5 - my) * 9).toFixed(2)}deg`);
    tile.style.setProperty("--ry", `${((mx - 0.5) * 11).toFixed(2)}deg`);
  }, []);
  const leave = useCallback((e: React.PointerEvent) => {
    const tile = (e.target as HTMLElement | null)?.closest<HTMLElement>(".oc-tile");
    if (!tile || tile.contains(e.relatedTarget as Node | null)) return;
    tile.style.setProperty("--rx", "0deg");
    tile.style.setProperty("--ry", "0deg");
  }, []);

  return (
    <div ref={root} className={cn("owner-holo", className)} onPointerDown={down} onPointerMove={move} onPointerOut={leave}>
      {children}
      {typeof document !== "undefined"
        ? createPortal(
            <div className="holo-layer" aria-hidden>
              {flashes.map((f) => (
                <span
                  key={f.id}
                  className="holo-flash"
                  style={{ left: f.x, top: f.y, width: f.w, height: f.h, borderRadius: f.r, ["--px" as string]: `${f.px}px`, ["--py" as string]: `${f.py}px` }}
                >
                  <span className="holo-flash-grid" />
                  <span className="holo-flash-scan" />
                  <span className="holo-flash-ripple" />
                  <span className="holo-flash-ring" />
                </span>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

/** A number that counts up to its value (and on to each new value) instead of jumping. */
export function CountUp({ value, format }: { value: number | null | undefined; format?: (n: number) => string }) {
  const [shown, setShown] = useState<number | null>(null);
  const from = useRef(0);
  useEffect(() => {
    if (value == null) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = from.current;
    if (reduce || start === value) {
      from.current = value;
      const t = window.setTimeout(() => setShown(value), 0);
      return () => window.clearTimeout(t);
    }
    let raf = 0;
    const t0 = performance.now();
    const dur = Math.min(1400, 500 + Math.abs(value - start) * 6);
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(start + (value - start) * eased));
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  if (value == null || shown == null) return <>–</>;
  return <>{format ? format(shown) : shown.toLocaleString("en-GB")}</>;
}

/** A headline number as a hologram tile: a coloured glass icon, the label and the live value. */
export function HoloTile({ label, value, icon: Icon, hue, note, format }: { label: string; value: number | null | undefined; icon: LucideIcon; hue: number; note?: string; format?: (n: number) => string }) {
  return (
    <div className="oc-tile glass rounded-2xl p-4" style={{ ["--h" as string]: hue }}>
      <span className="holo-sheen" aria-hidden />
      <div className="relative flex items-center justify-between gap-2">
        <p className="text-caption font-bold text-fg-3">{label}</p>
        <span className="glass-icon size-8 rounded-[10px]" aria-hidden>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="relative mt-1 font-display text-h2 font-[700] tabular">
        <CountUp value={value} format={format} />
      </p>
      {note ? <p className="relative text-caption font-semibold text-fg-3">{note}</p> : null}
    </div>
  );
}

/** Apple-style hues for the owner console (no pink). */
export const OWNER_HUES = {
  overview: 211,
  people: 135,
  reports: 4,
  messages: 238,
  announce: 30,
  setup: 186,
  live: 198,
  posters: 46,
  brand: 268,
  device: 165,
} as const;

"use client";

import { useRef, useState, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Swipe a row to the right to delete it, as on a phone. Past a third of the width the
 * row flies away and onDelete runs; a shorter swipe springs back. The row keeps its
 * normal buttons, so it works the same with a mouse or a keyboard.
 */
export function SwipeRow({ children, onDelete, label = "Delete", className }: { children: ReactNode; onDelete: () => void; label?: string; className?: string }) {
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const [dx, setDx] = useState(0);
  const [gone, setGone] = useState(false);
  const [dragging, setDragging] = useState(false);
  const width = useRef(1);
  const [w, setW] = useState(1);
  const past = dx > w / 3;
  return (
    <div className={cn("relative overflow-hidden rounded-2xl", gone && "pointer-events-none", className)} style={{ transition: gone ? "max-height .3s .2s, opacity .3s .2s" : undefined, maxHeight: gone ? 0 : 400, opacity: gone ? 0 : 1 }}>
      <div className={cn("absolute inset-0 flex items-center gap-2 rounded-2xl pl-5 font-bold text-white transition-colors", past ? "bg-bad" : "bg-bad/70")} aria-hidden>
        <Trash2 className={cn("size-5 transition-transform", past && "scale-125")} />
        {label}
      </div>
      <div
        className="relative touch-pan-y"
        style={{ transform: `translateX(${gone ? "110%" : `${dx}px`})`, transition: dragging ? "none" : "transform .28s cubic-bezier(.2,.9,.3,1.2)" }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          if ((e.target as HTMLElement).closest("button, a, input, textarea, select")) return;
          start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
          width.current = e.currentTarget.getBoundingClientRect().width;
          setW(width.current);
        }}
        onPointerMove={(e) => {
          const s0 = start.current;
          if (!s0 || s0.id !== e.pointerId) return;
          const mx = e.clientX - s0.x;
          if (!dragging) {
            if (Math.abs(e.clientY - s0.y) > 10) return void (start.current = null);
            if (mx < 8) return;
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          setDx(Math.max(0, mx));
        }}
        onPointerUp={() => {
          start.current = null;
          setDragging(false);
          if (dx > width.current / 3) {
            setGone(true);
            window.setTimeout(onDelete, 260);
          } else setDx(0);
        }}
        onPointerCancel={() => {
          start.current = null;
          setDragging(false);
          setDx(0);
        }}
      >
        {children}
      </div>
    </div>
  );
}

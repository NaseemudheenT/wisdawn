"use client";

import { useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { Trash2 } from "lucide-react";

/**
 * A row that can be swiped to the left to delete it (on touch screens and with a mouse or trackpad drag). A short
 * swipe shows the red Delete button; a long one asks straight away. The delete itself is always confirmed by the
 * caller. Keyboard and screen-reader users have the same action as a button inside the row.
 */
export function SwipeRow({ children, onDelete, label = "Delete", disabled = false }: { children: ReactNode; onDelete: () => void; label?: string; disabled?: boolean }) {
  const x = useMotionValue(0);
  const reveal = useTransform(x, [-110, -20, 0], [1, 0.4, 0]);
  const [open, setOpen] = useState(false);
  // A swipe is not a tap: the click that ends a drag (the pointer moved since it went down) must not open the row.
  const downX = useRef<number | null>(null);
  const snap = (to: number) => {
    void animate(x, to, { type: "spring", stiffness: 420, damping: 36 });
    setOpen(to !== 0);
  };
  if (disabled) return <>{children}</>;
  return (
    <div className="relative overflow-hidden">
      <motion.button
        type="button"
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        onClick={() => {
          snap(0);
          onDelete();
        }}
        style={{ opacity: reveal }}
        className="absolute inset-y-0 right-0 flex w-28 items-center justify-center gap-1.5 bg-[linear-gradient(160deg,#ef4444,#b91c1c)] text-small font-bold text-white"
      >
        <Trash2 className="size-4" aria-hidden /> {label}
      </motion.button>
      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -140, right: 0 }}
        dragElastic={{ left: 0.2, right: 0 }}
        style={{ x }}
        onPointerDownCapture={(e) => (downX.current = e.clientX)}
        onDragEnd={(_, info) => {
          const dx = x.get();
          if (dx < -170 || info.velocity.x < -900) {
            snap(0);
            onDelete();
          } else snap(dx < -55 ? -112 : 0);
        }}
        onClickCapture={(e) => {
          // A tap on an open row closes it instead of opening the row.
          const moved = downX.current !== null && Math.abs(e.clientX - downX.current) > 8;
          downX.current = null;
          if (moved) {
            e.stopPropagation();
            e.preventDefault();
          } else if (open) {
            e.stopPropagation();
            snap(0);
          }
        }}
        className="relative touch-pan-y bg-[var(--bg,transparent)]"
      >
        {children}
      </motion.div>
    </div>
  );
}

/** "Delete for good?" — the one confirmation every owner deletion goes through. */
export function ConfirmDelete({ title, body, busy, onCancel, onConfirm }: { title: string; body: string; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  return (
    <div role="alertdialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[300] grid place-items-center bg-[rgb(8_10_40/0.55)] p-5 backdrop-blur-md">
      <div className="glass grid w-full max-w-sm gap-3 rounded-[28px] p-6">
        <p className="font-display text-h3 font-[700]">{title}</p>
        <p className="text-small font-semibold text-fg-2">{body}</p>
        <div className="mt-2 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="h-11 rounded-full px-5 font-bold text-fg-2 hover:bg-subtle" autoFocus>
            Cancel
          </button>
          <button type="button" disabled={busy} onClick={onConfirm} className="h-11 rounded-full bg-[linear-gradient(160deg,#ef4444,#b91c1c)] px-5 font-bold text-white disabled:opacity-60">
            {busy ? "Deleting…" : "Delete for good"}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, BookOpenText, Check, ChevronLeft, Moon, MoreHorizontal, User } from "lucide-react";
import { FOCUS_MODES, setFocusMode, untilLabel, useFocusMode, type FocusModeId } from "@/lib/focus-modes";
import { cn } from "@/lib/cn";

const ICON: Record<FocusModeId, typeof Moon> = { dnd: Moon, study: BookOpen, reading: BookOpenText, sleep: Moon, personal: User };
export const focusIcon = (id: FocusModeId) => ICON[id];

/** The Control Center's Focus tile: shows the mode that's on, and opens the list of modes. */
export function FocusTile({ onOpen }: { onOpen: () => void }) {
  const f = useFocusMode();
  const Icon = f.info ? ICON[f.info.id] : Moon;
  return (
    <button type="button" onClick={onOpen} aria-label={f.info ? `Focus: ${f.info.name}. Change` : "Focus modes"} className="cc-tile flex h-full w-full items-center gap-2.5 rounded-[18px] p-3 text-left">
      <motion.span
        layout
        className={cn("grid size-8 shrink-0 place-items-center rounded-full transition-colors duration-300", !f.info && "cc-round")}
        style={f.info ? { background: f.info.color, color: "#fff" } : undefined}
      >
        <Icon className="size-[16px]" fill={f.info ? "currentColor" : "none"} aria-hidden />
      </motion.span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-bold leading-tight">{f.info ? f.info.name : "Focus"}</span>
        <span className="block truncate text-[11.5px] font-semibold leading-tight text-fg-3">{f.info ? untilLabel(f.until) : "Off"}</span>
      </span>
    </button>
  );
}

/** The list of Focus modes, opened in place over the Control Center, with how long each one lasts. */
export function FocusSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const f = useFocusMode();
  const [more, setMore] = useState<FocusModeId | null>(null);
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="focus-sheet"
          initial={{ opacity: 0, scale: 0.92, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: -6 }}
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          className="cc-panel absolute inset-2 z-10 origin-top overflow-y-auto rounded-[24px] bg-white/95 p-3 backdrop-blur-2xl scrollbar-none dark:bg-[#141a3c]/97"
          role="dialog"
          aria-label="Focus"
        >
          <div className="mb-2 flex items-center gap-2 px-1">
            <button type="button" onClick={onClose} className="cc-round grid size-8 place-items-center rounded-full" aria-label="Back to Control Center">
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <p className="text-[15px] font-bold">Focus</p>
          </div>
          <ul className="grid gap-2">
            {FOCUS_MODES.map((m) => {
              const Icon = ICON[m.id];
              const on = f.mode === m.id;
              return (
                <li key={m.id} className="cc-tile overflow-hidden rounded-[18px]">
                  <div className="flex items-center gap-3 p-3">
                    <button type="button" onClick={() => setFocusMode(on ? null : m.id)} aria-pressed={on} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <motion.span animate={{ scale: on ? 1.06 : 1 }} className="grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-300" style={{ background: on ? m.color : `${m.color}26`, color: on ? "#fff" : m.color }}>
                        <Icon className="size-[17px]" fill={on ? "currentColor" : "none"} aria-hidden />
                      </motion.span>
                      <span className="min-w-0">
                        <span className="block text-[14px] font-bold">{m.name}</span>
                        <span className="block truncate text-[11.5px] font-semibold text-fg-3">{on ? untilLabel(f.until) : m.line}</span>
                      </span>
                    </button>
                    {on ? <Check className="size-4 shrink-0" style={{ color: m.color }} aria-hidden /> : null}
                    <button type="button" onClick={() => setMore(more === m.id ? null : m.id)} aria-expanded={more === m.id} className="cc-round grid size-8 shrink-0 place-items-center rounded-full" aria-label={`${m.name}: how long`}>
                      <MoreHorizontal className="size-4" aria-hidden />
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {more === m.id ? (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
                        <div className="grid gap-1 border-t border-black/5 px-2 py-2 dark:border-white/10">
                          {(
                            [
                              ["hour", "For 1 hour"],
                              ["evening", "Until this evening"],
                              ["off", "Until I turn it off"],
                            ] as const
                          ).map(([len, label]) => (
                            <button key={len} type="button" onClick={() => { setFocusMode(m.id, len); setMore(null); }} className="rounded-xl px-3 py-2 text-left text-[13px] font-bold hover:bg-black/5 dark:hover:bg-white/10">
                              {label}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 px-2 text-[11.5px] font-semibold text-fg-3">While a Focus is on, Wisdawn holds back the alerts it doesn&apos;t allow and shows the Focus on the Dynamic Island.</p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

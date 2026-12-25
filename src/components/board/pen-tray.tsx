"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Circle, FunctionSquare, Minus, Plus, Square, StickyNote, Type } from "lucide-react";
import { cn } from "@/lib/cn";

export type PenId = "pen" | "mono" | "highlighter" | "eraser" | "pencil";
export type ShapeId = "line" | "arrow" | "rect" | "ellipse" | "text" | "note" | "graph";

/**
 * One tool in the tray, drawn in full: a light satin body, a band in the current ink and its own tip. Only the top
 * of each tool shows above the tray's edge; the chosen one rises so its tip and band are easy to see.
 */
function PenArt({ id, color }: { id: PenId; color: string }) {
  const body = `pb-${id}`;
  return (
    <svg viewBox="0 0 36 110" className="h-full w-full drop-shadow-[0_6px_6px_rgb(20_24_60/0.18)]" aria-hidden>
      <defs>
        <linearGradient id={body} x1="0" x2="1">
          <stop offset="0" stopColor="#dfe3ee" />
          <stop offset=".42" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9cfdd" />
        </linearGradient>
        <linearGradient id={`${body}-w`} x1="0" x2="1">
          <stop offset="0" stopColor="#e9c99a" />
          <stop offset=".45" stopColor="#f7dfb8" />
          <stop offset="1" stopColor="#d9b27c" />
        </linearGradient>
      </defs>
      {id === "pen" ? (
        <>
          <path d="M11 36 L18 6 L25 36 Z" fill="#eef0f6" stroke="#c4cad8" strokeWidth=".6" />
          <path d="M16.4 14 L18 6 L19.6 14 Z" fill={color} />
          <rect x="10" y="36" width="16" height="9" rx="1.5" fill={color} />
          <rect x="10" y="45" width="16" height="65" fill={`url(#${body})`} />
          <rect x="10" y="64" width="16" height="2" fill={color} opacity=".55" />
        </>
      ) : id === "mono" ? (
        <>
          <path d="M12 36 L16.6 16 L19.4 16 L24 36 Z" fill="#eef0f6" stroke="#c4cad8" strokeWidth=".6" />
          <rect x="17.1" y="5" width="1.8" height="12" rx=".9" fill="#2a2f45" />
          <rect x="10" y="36" width="16" height="6" rx="1.5" fill={color} />
          <rect x="10" y="42" width="16" height="68" fill={`url(#${body})`} />
        </>
      ) : id === "highlighter" ? (
        <>
          <path d="M11 36 L12.5 16 L25 9 L25 36 Z" fill={color} opacity=".9" />
          <rect x="10" y="36" width="16" height="11" rx="2" fill={color} opacity=".55" />
          <rect x="9" y="47" width="18" height="63" rx="3" fill={`url(#${body})`} />
        </>
      ) : id === "eraser" ? (
        <>
          <rect x="10" y="8" width="16" height="30" rx="6" fill="#eef2fa" stroke="#c4cad8" strokeWidth=".8" />
          <rect x="10" y="30" width="16" height="8" fill="#d5dbea" />
          <rect x="10" y="38" width="16" height="72" fill={`url(#${body})`} />
          <rect x="10" y="38" width="16" height="3" fill="#9aa6c2" opacity=".6" />
        </>
      ) : (
        <>
          <path d="M11 36 L18 7 L25 36 Z" fill={`url(#${body}-w)`} />
          <path d="M16.3 14 L18 7 L19.7 14 Z" fill="#3b3f52" />
          <rect x="10" y="36" width="16" height="74" fill={color} opacity=".92" />
          <rect x="14.5" y="36" width="1.5" height="74" fill="#fff" opacity=".35" />
        </>
      )}
    </svg>
  );
}

const PENS: { id: PenId; label: string }[] = [
  { id: "pen", label: "Pen" },
  { id: "mono", label: "Fineliner" },
  { id: "highlighter", label: "Marker" },
  { id: "eraser", label: "Eraser" },
  { id: "pencil", label: "Pencil" },
];
const SIZES = [2, 4, 7, 12];
const ERASER_SIZES = [{ r: 10, label: "Small" }, { r: 22, label: "Medium" }, { r: 46, label: "Large" }];
const SHAPES: { id: ShapeId; label: string; icon: typeof Minus }[] = [
  { id: "text", label: "Text", icon: Type },
  { id: "note", label: "Sticky note", icon: StickyNote },
  { id: "line", label: "Line", icon: Minus },
  { id: "arrow", label: "Arrow", icon: ArrowRight },
  { id: "rect", label: "Box", icon: Square },
  { id: "ellipse", label: "Circle", icon: Circle },
  { id: "graph", label: "Graph of a function", icon: FunctionSquare },
];

/**
 * The pen tray: a light glass tray of real-looking tools (pen, fineliner, marker, eraser, pencil). The chosen tool rises;
 * tap it again for its thickness (for the eraser: its size, and whether it erases part of the ink or whole
 * objects). The colour ring opens the colours, and + adds text, notes, shapes and graphs.
 */
export function PenTray({
  tool,
  color,
  width,
  inks,
  onTool,
  onColor,
  onWidth,
  eraserSize = 22,
  eraserMode = "part",
  onEraserSize,
  onEraserMode,
}: {
  tool: string;
  color: string;
  width: number;
  inks: string[];
  onTool: (t: PenId | ShapeId) => void;
  onColor: (c: string) => void;
  onWidth: (w: number) => void;
  eraserSize?: number;
  eraserMode?: "part" | "whole";
  onEraserSize?: (r: number) => void;
  onEraserMode?: (m: "part" | "whole") => void;
}) {
  const [menu, setMenu] = useState<"size" | "eraser" | "color" | "plus" | null>(null);
  const toggle = (m: typeof menu) => setMenu((x) => (x === m ? null : m));
  return (
    <div className="relative mx-auto w-fit">
      <AnimatePresence>
        {menu ? (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="absolute bottom-[calc(100%+10px)] left-1/2 z-20 -translate-x-1/2 rounded-[22px] bg-white/95 p-3 text-[#1b2150] shadow-[0_24px_50px_-22px_rgb(20_24_60/0.45)] ring-1 ring-[#1b2150]/10 backdrop-blur-xl dark:bg-[#1b1f3a]/95 dark:text-white dark:ring-white/10"
          >
            {menu === "eraser" ? (
              <div className="grid gap-3">
                <div className="flex gap-1.5" role="radiogroup" aria-label="What the eraser removes">
                  {(
                    [
                      ["part", "Erase part", "Only the ink it touches"],
                      ["whole", "Erase whole", "A whole stroke or object"],
                    ] as const
                  ).map(([m, label, hint]) => (
                    <button key={m} type="button" role="radio" aria-checked={eraserMode === m} onClick={() => onEraserMode?.(m)} className={cn("w-[128px] rounded-2xl p-2 text-left", eraserMode === m ? "bg-[#3552f0]/12 ring-1 ring-[#3552f0]/30 dark:bg-white/15" : "hover:bg-black/5 dark:hover:bg-white/10")}>
                      <span className="block text-[12px] font-bold">{label}</span>
                      <span className="block text-[10.5px] font-semibold opacity-65">{hint}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-3" role="radiogroup" aria-label="Eraser size">
                  {ERASER_SIZES.map((x) => (
                    <button key={x.r} type="button" role="radio" aria-checked={eraserSize === x.r} aria-label={`${x.label} eraser`} onClick={() => { onEraserSize?.(x.r); setMenu(null); }} className={cn("grid size-12 place-items-center rounded-full", eraserSize === x.r ? "bg-[#3552f0]/12 ring-1 ring-[#3552f0]/30 dark:bg-white/15" : "hover:bg-black/5 dark:hover:bg-white/10")}>
                      <span className="rounded-full border-2 border-current" style={{ width: 8 + x.r * 0.6, height: 8 + x.r * 0.6 }} />
                    </button>
                  ))}
                </div>
              </div>
            ) : menu === "size" ? (
              <div className="flex items-center gap-3" role="radiogroup" aria-label="Thickness">
                {SIZES.map((w) => (
                  <button key={w} type="button" role="radio" aria-checked={width === w} aria-label={`${w} pt`} onClick={() => { onWidth(w); setMenu(null); }} className={cn("grid size-10 place-items-center rounded-full", width === w ? "bg-[#3552f0]/12 ring-1 ring-[#3552f0]/30 dark:bg-white/15" : "hover:bg-black/5 dark:hover:bg-white/10")}>
                    <span className="rounded-full" style={{ width: w + 3, height: w + 3, background: color }} />
                  </button>
                ))}
              </div>
            ) : menu === "color" ? (
              <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label="Colour">
                {inks.map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={`Colour ${c}`} onClick={() => { onColor(c); setMenu(null); }} className={cn("size-8 rounded-full ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#1b1f3a]", color === c ? "ring-[#3552f0] dark:ring-white" : "ring-transparent")} style={{ background: c }} />
                ))}
                <label className="relative grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full bg-[conic-gradient(#ff3b30,#ffcc00,#34c759,#00c7be,#0a84ff,#5e5ce6,#ff3b30)]" aria-label="Any colour">
                  <input type="color" value={color} onChange={(e) => onColor(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
                </label>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-1.5">
                {SHAPES.map((x) => {
                  const Icon = x.icon;
                  return (
                    <button key={x.id} type="button" onClick={() => { onTool(x.id); setMenu(null); }} aria-pressed={tool === x.id} className={cn("flex w-[72px] flex-col items-center gap-1 rounded-2xl p-2 text-[11px] font-bold", tool === x.id ? "bg-[#3552f0]/12 ring-1 ring-[#3552f0]/30 dark:bg-white/15" : "hover:bg-black/5 dark:hover:bg-white/10")}>
                      <Icon className="size-5" aria-hidden />
                      {x.label}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
      <div role="toolbar" aria-label="Pens" className="flex h-[78px] items-end gap-2.5 rounded-[24px] bg-white/80 pl-5 pr-3 shadow-[0_18px_44px_-22px_rgb(20_24_60/0.45),inset_0_1px_0_rgb(255_255_255/0.9)] ring-1 ring-[#1b2150]/10 backdrop-blur-xl dark:bg-[#1b1f3a]/85 dark:ring-white/10 dark:shadow-[0_18px_44px_-22px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.08)]">
        <div className="flex h-full items-end gap-1.5 overflow-hidden">
          {PENS.map((p) => {
            const on = tool === p.id;
            return (
              <motion.button
                key={p.id}
                type="button"
                aria-label={p.id === "eraser" ? `Eraser (${eraserMode === "part" ? "erases part" : "erases whole objects"}); tap again for options` : on ? `${p.label}; tap again for thickness` : p.label}
                aria-pressed={on}
                title={p.label}
                onClick={() => (on ? toggle(p.id === "eraser" ? "eraser" : "size") : (onTool(p.id), setMenu(null)))}
                initial={false}
                animate={{ y: on ? 4 : 26 }}
                whileHover={{ y: on ? 2 : 20 }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                className="relative h-[96px] w-9 shrink-0 rounded-t-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3552f0]/60"
              >
                <PenArt id={p.id} color={color} />
              </motion.button>
            );
          })}
        </div>
        <span className="mb-[22px] h-8 w-px self-end bg-[#1b2150]/12 dark:bg-white/12" aria-hidden />
        <div className="mb-[18px] flex items-center gap-1.5 self-end">
          {tool !== "eraser" ? (
            <button type="button" onClick={() => toggle("size")} aria-label={`Thickness ${width} pt`} aria-expanded={menu === "size"} title="Thickness" className="grid size-10 place-items-center rounded-full bg-[#1b2150]/6 ring-1 ring-[#1b2150]/10 hover:bg-[#1b2150]/10 dark:bg-white/90 dark:ring-white/20 dark:hover:bg-white">
              <span className="rounded-full" style={{ width: Math.min(16, width + 4), height: Math.min(16, width + 4), background: color }} />
            </button>
          ) : null}
          <button type="button" onClick={() => toggle("color")} aria-label="Colours" aria-expanded={menu === "color"} title="Colour" className="grid size-10 place-items-center rounded-full bg-[conic-gradient(#ff3b30,#ffcc00,#34c759,#00c7be,#0a84ff,#5e5ce6,#ff3b30)] p-[3px]">
            <span className="size-full rounded-full ring-[3px] ring-white" style={{ background: color }} />
          </button>
          <button type="button" onClick={() => toggle("plus")} aria-label="Text, notes and shapes" aria-expanded={menu === "plus"} title="Text, notes and shapes" className="grid size-10 place-items-center rounded-full bg-[#3552f0] text-white shadow-[0_8px_18px_-8px_rgb(53_82_240/0.8)] hover:brightness-110">
            <Plus className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Circle, FunctionSquare, Minus, Plus, Square, StickyNote, Type } from "lucide-react";
import { cn } from "@/lib/cn";

export type PenId = "pen" | "mono" | "highlighter" | "eraser" | "pencil";
export type ShapeId = "line" | "arrow" | "rect" | "ellipse" | "text" | "note" | "graph";

/** One drawn pen in the tray: a dark body, a coloured band and its own tip, like real tools on a desk. */
function PenArt({ id, color }: { id: PenId; color: string }) {
  const band = id === "eraser" ? "#f4a3a8" : color;
  return (
    <svg viewBox="0 0 40 120" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`b-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#2b2b31" />
          <stop offset=".45" stopColor="#4a4a52" />
          <stop offset="1" stopColor="#1c1c21" />
        </linearGradient>
        <linearGradient id={`s-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".25" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".25" />
          <stop offset="1" stopColor="#000" stopOpacity=".25" />
        </linearGradient>
      </defs>
      {id === "pen" ? (
        <>
          <path d="M14 34 L20 4 L26 34 Z" fill="#e9e6f0" />
          <path d="M18.2 12 L20 4 L21.8 12 Z" fill={color} />
          <rect x="12" y="34" width="16" height="10" fill={band} />
        </>
      ) : id === "mono" ? (
        <>
          <path d="M15 34 L18.5 14 L21.5 14 L25 34 Z" fill="#d9d6e0" />
          <rect x="19" y="4" width="2" height="12" fill="#2b2b31" />
          <rect x="12" y="34" width="16" height="6" fill={band} />
        </>
      ) : id === "highlighter" ? (
        <>
          <path d="M13 34 L15 12 L27 6 L27 34 Z" fill={color} />
          <rect x="12" y="34" width="16" height="10" fill={band} opacity=".85" />
        </>
      ) : id === "eraser" ? (
        <>
          <rect x="12" y="8" width="16" height="30" rx="5" fill="#f4a3a8" />
          <rect x="12" y="30" width="16" height="8" fill="#e58a90" />
        </>
      ) : (
        <>
          <path d="M13 34 L20 6 L27 34 Z" fill="#cfc6b8" />
          <path d="M18 14 L20 6 L22 14 Z" fill="#3a3a3a" />
          {[16, 20, 24, 28, 32].map((y) => (
            <path key={y} d={`M${13 + (34 - y) * 0.25} ${y} L${27 - (34 - y) * 0.25} ${y - 3}`} stroke="#9c9386" strokeWidth=".7" />
          ))}
        </>
      )}
      <rect x="12" y={id === "mono" ? 40 : 44} width="16" height="80" fill={`url(#b-${id})`} />
      <rect x="12" y={id === "mono" ? 40 : 44} width="16" height="80" fill={`url(#s-${id})`} opacity=".5" />
      {id === "pen" || id === "mono" ? <rect x="12" y="70" width="16" height="3" fill="#fff" opacity=".85" /> : null}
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
 * The pen tray: a dark tray of real-looking tools (pen, fineliner, marker, eraser, pencil). The chosen tool rises;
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
            className="absolute bottom-[calc(100%+10px)] left-1/2 z-20 -translate-x-1/2 rounded-[22px] bg-[#1c1c21]/95 p-3 text-white shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/10 backdrop-blur"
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
                    <button key={m} type="button" role="radio" aria-checked={eraserMode === m} onClick={() => onEraserMode?.(m)} className={cn("w-[128px] rounded-2xl p-2 text-left", eraserMode === m ? "bg-white/20" : "hover:bg-white/10")}>
                      <span className="block text-[12px] font-bold">{label}</span>
                      <span className="block text-[10.5px] font-semibold text-white/65">{hint}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-3" role="radiogroup" aria-label="Eraser size">
                  {ERASER_SIZES.map((x) => (
                    <button key={x.r} type="button" role="radio" aria-checked={eraserSize === x.r} aria-label={`${x.label} eraser`} onClick={() => { onEraserSize?.(x.r); setMenu(null); }} className={cn("grid size-12 place-items-center rounded-full", eraserSize === x.r ? "bg-white/20" : "hover:bg-white/10")}>
                      <span className="rounded-full border-2 border-white" style={{ width: 8 + x.r * 0.6, height: 8 + x.r * 0.6 }} />
                    </button>
                  ))}
                </div>
              </div>
            ) : menu === "size" ? (
              <div className="flex items-center gap-3" role="radiogroup" aria-label="Thickness">
                {SIZES.map((w) => (
                  <button key={w} type="button" role="radio" aria-checked={width === w} aria-label={`${w} pt`} onClick={() => { onWidth(w); setMenu(null); }} className={cn("grid size-10 place-items-center rounded-full", width === w ? "bg-white/20" : "hover:bg-white/10")}>
                    <span className="rounded-full bg-white" style={{ width: w + 3, height: w + 3 }} />
                  </button>
                ))}
              </div>
            ) : menu === "color" ? (
              <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label="Colour">
                {inks.map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={`Colour ${c}`} onClick={() => { onColor(c); setMenu(null); }} className={cn("size-8 rounded-full ring-2 ring-offset-2 ring-offset-[#1c1c21]", color === c ? "ring-white" : "ring-transparent")} style={{ background: c }} />
                ))}
                <label className="relative grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]" aria-label="Any colour">
                  <input type="color" value={color} onChange={(e) => onColor(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
                </label>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-1.5">
                {SHAPES.map((x) => {
                  const Icon = x.icon;
                  return (
                    <button key={x.id} type="button" onClick={() => { onTool(x.id); setMenu(null); }} aria-pressed={tool === x.id} className={cn("flex w-[72px] flex-col items-center gap-1 rounded-2xl p-2 text-[11px] font-bold", tool === x.id ? "bg-white/20" : "hover:bg-white/10")}>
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
      <div role="toolbar" aria-label="Pens" className="flex h-[92px] items-end gap-1 overflow-hidden rounded-[26px] bg-[linear-gradient(180deg,#26262c,#141418)] px-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_18px_40px_-20px_rgb(0_0_0/0.7)] ring-1 ring-black/40">
        {PENS.map((p) => {
          const on = tool === p.id;
          return (
            <motion.button
              key={p.id}
              type="button"
              aria-label={p.id === "eraser" ? `Eraser (${eraserMode === "part" ? "erases part" : "erases whole objects"}); tap again for options` : p.label}
              aria-pressed={on}
              title={p.label}
              onClick={() => (on ? toggle(p.id === "eraser" ? "eraser" : "size") : (onTool(p.id), setMenu(null)))}
              animate={{ y: on ? 6 : 34 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              className="h-[110px] w-10 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <PenArt id={p.id} color={color} />
            </motion.button>
          );
        })}
        <span className="mx-2 mb-6 h-9 w-px self-end bg-white/12" aria-hidden />
        <button type="button" onClick={() => toggle("color")} aria-label="Colours" aria-expanded={menu === "color"} className="mb-5 grid size-9 shrink-0 place-items-center rounded-full bg-[conic-gradient(#ff3b30,#ffcc00,#34c759,#0a84ff,#bf5af2,#ff3b30)] p-[3px]">
          <span className="size-full rounded-full ring-2 ring-[#1c1c21]" style={{ background: color }} />
        </button>
        <button type="button" onClick={() => toggle("plus")} aria-label="Text, notes and shapes" aria-expanded={menu === "plus"} className="mb-5 ml-2 grid size-9 shrink-0 place-items-center rounded-full bg-white/12 text-white hover:bg-white/20">
          <Plus className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}

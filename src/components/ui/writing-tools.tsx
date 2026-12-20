"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Copy, Loader2, PenTool, X } from "lucide-react";
import { runWritingTool, WRITING_TOOLS, type WritingTool } from "@/lib/writing-tools";
import { cn } from "@/lib/cn";

/**
 * The Writing Tools button: proofread, rewrite, change the tone, summarise, pull out key points, or turn text into
 * a list or a table. Shows the result first; nothing changes until "Replace".
 */
export function WritingTools({ text, onReplace, className, dark }: { text: string; onReplace: (t: string) => void; className?: string; dark?: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<WritingTool | null>(null);
  const [out, setOut] = useState<{ text: string; by: "ai" | "device"; tool: WritingTool } | null>(null);
  const [copied, setCopied] = useState(false);
  const run = async (tool: WritingTool) => {
    setBusy(tool);
    const r = await runWritingTool(tool, text);
    setOut({ ...r, tool });
    setBusy(null);
  };
  const close = () => {
    setOpen(false);
    setOut(null);
  };
  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        disabled={!text.trim()}
        aria-expanded={open}
        className={cn("inline-flex h-10 items-center gap-2 rounded-full px-4 text-small font-bold transition-colors disabled:opacity-40", dark ? "bg-white/12 text-white hover:bg-white/20" : "bg-subtle hover:bg-muted")}
      >
        <PenTool className="size-4" aria-hidden /> Writing Tools
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="absolute bottom-[calc(100%+8px)] left-0 z-30 w-[min(360px,calc(100vw-32px))] rounded-[22px] bg-[#1c1c24]/95 p-3 text-white shadow-[0_24px_60px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/10 backdrop-blur-xl"
            role="dialog"
            aria-label="Writing Tools"
          >
            {out ? (
              <div className="grid gap-2">
                <div className="flex items-center justify-between text-caption font-bold text-white/70">
                  <span>{WRITING_TOOLS.find((x) => x.id === out.tool)?.label}{out.by === "device" ? " · on this device" : ""}</span>
                  <button type="button" onClick={() => setOut(null)} className="rounded-full px-2 py-0.5 hover:bg-white/10">Back</button>
                </div>
                <p className="max-h-60 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-white/8 p-3 text-small leading-relaxed">{out.text}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => { onReplace(out.text); close(); }} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-white text-small font-bold text-[#121a5c]"><Check className="size-4" aria-hidden /> Replace</button>
                  <button type="button" onClick={async () => { await navigator.clipboard.writeText(out.text).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/12 px-3 text-small font-bold"><Copy className="size-4" aria-hidden /> {copied ? "Copied" : "Copy"}</button>
                  <button type="button" onClick={close} className="grid size-9 place-items-center rounded-full bg-white/12" aria-label="Close"><X className="size-4" aria-hidden /></button>
                </div>
              </div>
            ) : (
              <div className="grid gap-2">
                {(["edit", "tone", "shape"] as const).map((g) => (
                  <div key={g} className={cn("grid gap-1.5", g === "edit" ? "grid-cols-2" : "grid-cols-3")}>
                    {WRITING_TOOLS.filter((x) => x.group === g).map((x) => (
                      <button key={x.id} type="button" onClick={() => void run(x.id)} disabled={busy !== null} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-white/8 text-small font-bold hover:bg-white/15 disabled:opacity-50">
                        {busy === x.id ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                        {x.label}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

"use client";

import { useEffect, useState, type ComponentType } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlignLeft, ArrowUp, Briefcase, Check, ChevronLeft, Copy, List, ListChecks, Loader2, RefreshCw, Shrink, Smile, SpellCheck, Table, WandSparkles, X } from "lucide-react";
import { markChanges, runCustomChange, runWritingTool, WRITING_TOOLS, type WritingTool } from "@/lib/writing-tools";
import { GlassIcon } from "@/components/ui/glyph";
import { cn } from "@/lib/cn";

const ICON: Record<WritingTool, ComponentType<{ className?: string; strokeWidth?: number; style?: React.CSSProperties }>> = {
  proofread: SpellCheck,
  rewrite: RefreshCw,
  friendly: Smile,
  professional: Briefcase,
  concise: Shrink,
  summary: AlignLeft,
  keypoints: ListChecks,
  list: List,
  table: Table,
};

let aiState: Promise<boolean> | null = null;
const aiReady = () => (aiState ??= fetch("/api/services").then((r) => r.json()).then((j: { ai?: boolean }) => Boolean(j.ai)).catch(() => false));

type Result = { text: string; by: "ai" | "device"; label: string; again: () => Promise<void> };

/**
 * Writing Tools: a glass panel with "Describe your change" (Wisdawn AI), Proofread and Rewrite, three tones and
 * four shapes. The result shows the changed words marked; nothing changes in your text until "Replace".
 */
export function WritingTools({ text, onReplace, className, dark }: { text: string; onReplace: (t: string) => void; className?: string; dark?: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [out, setOut] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const [ask, setAsk] = useState("");
  const [ai, setAi] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (open) void aiReady().then(setAi);
  }, [open]);

  const run = async (tool: WritingTool) => {
    const label = WRITING_TOOLS.find((x) => x.id === tool)?.label ?? "";
    setBusy(tool);
    const r = await runWritingTool(tool, text);
    setOut({ ...r, label, again: () => run(tool) });
    setBusy(null);
  };
  const custom = async () => {
    const q = ask.trim();
    if (!q) return;
    setBusy("custom");
    setNote("");
    const r = await runCustomChange(q, text);
    setBusy(null);
    if (r) setOut({ text: r, by: "ai", label: q.length > 32 ? `${q.slice(0, 31)}…` : q, again: custom });
    else setNote("Describe your change needs Wisdawn AI, which isn't switched on yet. The tools below work now.");
  };
  const close = () => {
    setOpen(false);
    setOut(null);
    setNote("");
  };
  const edit = WRITING_TOOLS.filter((x) => x.group === "edit");
  const rows = (g: "tone" | "shape") => WRITING_TOOLS.filter((x) => x.group === g);

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        disabled={!text.trim()}
        aria-expanded={open}
        className={cn("wt-trigger inline-flex h-10 items-center gap-2 rounded-full pl-1.5 pr-4 text-small font-bold disabled:opacity-40", dark && "text-white")}
      >
        <GlassIcon icon={WandSparkles} hue={222} size={28} /> Writing Tools
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="wt-panel absolute bottom-[calc(100%+10px)] left-0 z-30 w-[min(380px,calc(100vw-32px))] origin-bottom-left p-3"
            role="dialog"
            aria-label="Writing Tools"
          >
            <div className="mb-2.5 flex items-center gap-2.5 px-1">
              {out ? (
                <button type="button" onClick={() => setOut(null)} className="wt-row-btn grid size-8 place-items-center rounded-full" aria-label="Back to Writing Tools">
                  <ChevronLeft className="size-4" aria-hidden />
                </button>
              ) : (
                <GlassIcon icon={WandSparkles} hue={222} size={30} />
              )}
              <p className="min-w-0 flex-1">
                <span className="block truncate font-bold leading-tight">{out ? out.label : "Writing Tools"}</span>
                <span className="block text-caption font-semibold opacity-60">{out ? (out.by === "ai" ? "Wisdawn AI" : "On this device") : ai ? "Wisdawn AI" : "On this device"}</span>
              </p>
              <button type="button" onClick={close} className="wt-row-btn grid size-8 place-items-center rounded-full" aria-label="Close Writing Tools">
                <X className="size-4" aria-hidden />
              </button>
            </div>

            {out ? (
              <div className="grid gap-2.5">
                <p className="wt-result max-h-64 overflow-y-auto whitespace-pre-wrap p-3.5 text-small leading-relaxed">
                  {markChanges(text, out.text).map((p, i) =>
                    p.changed ? (
                      <span key={i}>
                        <mark className="wt-mark">{p.t.trimEnd()}</mark>
                        {p.t.slice(p.t.trimEnd().length)}
                      </span>
                    ) : (
                      <span key={i}>{p.t}</span>
                    ),
                  )}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onReplace(out.text);
                      close();
                    }}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-[linear-gradient(160deg,#3b82f6,#2445c8)] text-small font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.45)]"
                  >
                    <Check className="size-4" aria-hidden /> Replace
                  </button>
                  <button type="button" disabled={busy !== null} onClick={() => void out.again()} className="wt-row-btn inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-small font-bold" aria-label="Try again">
                    {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(out.text).catch(() => {});
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }}
                    className="wt-row-btn inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-small font-bold"
                  >
                    <Copy className="size-4" aria-hidden /> {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid gap-2.5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void custom();
                  }}
                  className="wt-field flex items-center gap-2 rounded-full py-1 pl-4 pr-1"
                >
                  <input
                    value={ask}
                    onChange={(e) => setAsk(e.target.value)}
                    placeholder="Describe your change"
                    aria-label="Describe your change"
                    className="min-w-0 flex-1 bg-transparent py-1.5 text-small font-semibold outline-none placeholder:opacity-60"
                  />
                  <button type="submit" disabled={!ask.trim() || busy !== null} aria-label="Make the change" className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2f6bf0] text-white disabled:opacity-35">
                    {busy === "custom" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ArrowUp className="size-4" strokeWidth={2.6} aria-hidden />}
                  </button>
                </form>
                {note ? <p className="px-1 text-caption font-semibold opacity-75">{note}</p> : null}
                <div className="grid grid-cols-2 gap-2">
                  {edit.map((x) => (
                    <button key={x.id} type="button" onClick={() => void run(x.id)} disabled={busy !== null} className="wt-big flex flex-col items-center gap-1.5 rounded-2xl py-3 text-small font-bold disabled:opacity-50">
                      {busy === x.id ? <Loader2 className="size-[30px] animate-spin p-1" aria-hidden /> : <GlassIcon icon={ICON[x.id]} hue={x.id === "proofread" ? 150 : 212} size={30} />}
                      {x.label}
                    </button>
                  ))}
                </div>
                {(["tone", "shape"] as const).map((g) => (
                  <div key={g} className="wt-group overflow-hidden rounded-2xl">
                    {rows(g).map((x) => (
                      <button key={x.id} type="button" onClick={() => void run(x.id)} disabled={busy !== null} className="wt-row flex w-full items-center gap-3 px-3 py-2 text-left text-small font-bold disabled:opacity-50">
                        {busy === x.id ? <Loader2 className="size-[26px] animate-spin p-1" aria-hidden /> : <GlassIcon icon={ICON[x.id]} hue={g === "tone" ? 196 : 244} size={26} />}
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

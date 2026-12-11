"use client";

import Link from "next/link";
import { Check, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { levelColor, levels } from "@/data/curriculum";
import { useLearner } from "@/lib/learner-store";
import { levelProgress, levelStatus } from "@/lib/progress";

/** Vertical CEFR journey, C2 at the top and Pre-A1 at the bottom, as in the reference design. */
export function LevelPath({ className, compact }: { className?: string; compact?: boolean }) {
  const s = useLearner();
  const ordered = [...levels].reverse().map((lv) => {
    const st = s ? levelStatus(s, lv.id) : lv.id === "pre-a1" ? "current" : "soon";
    return { ...lv, progress: s && lv.ready ? levelProgress(s, lv.id) : 0, status: (st === "done" ? "done" : st === "current" ? "current" : "locked") as typeof lv.status, live: st };
  });
  return (
    <ol className={cn("relative flex flex-col gap-2.5", className)} aria-label="Levels from C2 down to Pre-A1">
      <span className="absolute bottom-6 left-[1.2rem] top-6 w-0.5 rounded-full bg-gradient-to-b from-[#ff7fc8]/50 via-[#8f88ff]/60 to-[#3fe0c5]/70" aria-hidden />
      {ordered.map((lv) => {
        const current = lv.status === "current";
        const done = lv.status === "done";
        return (
          <li key={lv.id} className="relative flex items-center gap-3">
            <span
              className={cn(
                "relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-2 font-display text-caption font-[700]",
                current ? "border-transparent bg-gold text-[#2a1a00] shadow-[0_0_24px_rgb(255_200_60/0.6)]" : "bg-elevated",
              )}
              style={!current ? { borderColor: levelColor[lv.id], color: levelColor[lv.id] } : undefined}
              aria-hidden
            >
              {current ? <Star className="size-5" fill="currentColor" /> : done ? <Check className="size-4" strokeWidth={3} /> : lv.code.replace("Pre-", "")}
            </span>
            <Link
              href={current ? "/learn" : "/learn/levels"}
              className={cn(
                "flex min-w-0 flex-1 items-center gap-3 rounded-md border px-3.5 py-2.5 transition-colors",
                current ? "border-[#8f7bff] bg-[linear-gradient(120deg,rgb(124_77_255/0.35),rgb(60_108_242/0.2))] glow" : "border-line bg-surface hover:border-line-strong",
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-caption font-bold" style={{ color: levelColor[lv.id] }}>
                  {lv.code}
                </span>
                <span className="block truncate font-semibold">{lv.name}</span>
                {!compact ? <span className="block text-caption text-fg-3">{current ? `${lv.progress}% complete` : done ? "Complete" : lv.ready ? `${lv.plannedUnits} units` : `${lv.plannedUnits} units, in preparation`}</span> : null}
              </span>
              {lv.live === "soon" ? <span className="shrink-0 text-caption font-bold text-fg-3">Soon</span> : <span className="font-display text-small font-[700] tabular">{lv.progress}%</span>}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

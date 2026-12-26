"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Hammer, Sparkles } from "lucide-react";
import { logActivity, saveWork, useLearner } from "@/lib/learner-store";
import type { SubjectTask } from "@/data/subjects";
import { playSfx } from "@/lib/sfx";
import { cn } from "@/lib/cn";

/**
 * The lesson's "Do it" step: a real task to carry out in the learner's own life, step by step, ending in
 * something they made. Ticked steps and their notes are saved with their account; finishing earns XP once and
 * the work stays in the lesson to look back on.
 */
export function DoIt({ lessonKey, lessonId, title, task }: { lessonKey: string; lessonId: string; title: string; task: SubjectTask }) {
  const s = useLearner();
  const reduce = useReducedMotion();
  const work = s?.work?.[lessonId];
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? work?.text ?? "";
  const ticked = new Set(work?.steps ?? []);
  const done = Boolean(work?.done);
  const ready = ticked.size === task.steps.length && text.trim().length >= 10;

  const tick = (i: number) => {
    const next = new Set(ticked);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    saveWork(lessonId, { steps: [...next].sort() });
    if (!ticked.has(i)) playSfx("tick");
  };
  const finish = () => {
    saveWork(lessonId, { text, done: new Date().toISOString() });
    const first = logActivity({ key: `${lessonKey}-doit`, title: `Did it: ${title}`, xp: 15, seconds: 0 });
    playSfx(first ? "levelup" : "complete");
  };

  return (
    <div className="grid gap-4">
      <div className="flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(145deg,#ff9f0a,#ff6a3d)] text-white shadow-[0_10px_24px_-12px_rgb(255_106_61/0.9)]">
          <Hammer className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-caption font-bold text-fg-3">Do it for real</p>
          <h2 className="font-display text-h3 font-[700]">{task.title}</h2>
          <p className="text-small font-semibold text-fg-2">
            <span className="font-bold text-fg">You make: </span>
            {task.make}
          </p>
        </div>
      </div>

      <ol className="grid gap-2">
        {task.steps.map((st, i) => {
          const on = ticked.has(i);
          return (
            <li key={i}>
              <button type="button" onClick={() => tick(i)} aria-pressed={on} disabled={done} className={cn("flex w-full items-start gap-3 rounded-2xl border-2 p-3 text-left transition-colors", on ? "border-ok bg-ok-soft" : "border-line bg-elevated hover:border-ink", done && "cursor-default")}>
                <motion.span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-caption font-black", on ? "bg-ok text-white" : "bg-subtle text-fg-2")} animate={on && !reduce ? { scale: [1, 1.25, 1] } : undefined}>
                  {on ? <Check className="size-4" strokeWidth={3} aria-hidden /> : i + 1}
                </motion.span>
                <span className={cn("min-w-0 font-semibold", on && "text-ok-strong")}>{st}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <label className="grid gap-1.5">
        <span className="text-small font-bold">Your work</span>
        <textarea
          value={text}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => draft !== null && saveWork(lessonId, { text: draft })}
          disabled={done}
          rows={5}
          placeholder="Write what you did, your numbers and what you found. It is saved with your account."
          className="w-full resize-y rounded-2xl border-2 border-line bg-elevated px-4 py-3 font-semibold outline-none focus:border-ink disabled:opacity-80"
        />
      </label>

      {done ? (
        <motion.p className="flex items-center gap-2 rounded-2xl bg-ok-soft px-4 py-3 font-bold text-ok-strong" initial={reduce ? false : { scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Sparkles className="size-5" aria-hidden /> Done. You made it for real, and it is saved in this lesson.
        </motion.p>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={finish} disabled={!ready} className="inline-flex h-12 items-center gap-2 rounded-xl bg-[linear-gradient(145deg,#ff9f0a,#ff6a3d)] px-6 font-display font-[700] text-white shadow-[0_6px_0_#b9430b] active:translate-y-1 active:shadow-[0_3px_0_#b9430b] disabled:opacity-50">
            <Check className="size-5" aria-hidden /> I did it · +15 XP
          </button>
          {!ready ? <span className="text-small font-semibold text-fg-2">Tick each step and write what you did to finish.</span> : null}
        </div>
      )}
      <p className="text-caption font-semibold text-fg-3">You can do this step now or later. The lesson counts as finished either way.</p>
    </div>
  );
}

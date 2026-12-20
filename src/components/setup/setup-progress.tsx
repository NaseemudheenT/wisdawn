"use client";

import { ArrowRight, Check, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { AccountCardOnly } from "@/components/account/my-pass";

export type SetupStep = { id: string; label: string; state: "todo" | "doing" | "done"; note?: string };

/**
 * Shown while a new learner's Wisdawn is set up. Every line is a real step running in order (setup-form.tsx
 * `finish`): nothing is ticked until its work has finished, and a step that could not run says so.
 */
export function SetupProgress({ steps, name, handle, onStart }: { steps: SetupStep[]; name: string; handle?: string; onStart?: () => void }) {
  const done = steps.filter((s) => s.state === "done").length;
  // Everything is set up: the new Wisdawn account card drops in on its lanyard.
  if (onStart && done === steps.length)
    return (
      <div role="dialog" aria-modal="true" aria-labelledby="setup-card-title" className="fixed inset-0 z-[110] grid place-items-center overflow-y-auto bg-[#050816]/80 p-5 backdrop-blur-xl">
        <div className="grid w-full max-w-md justify-items-center gap-2 text-center text-white">
          <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 120, damping: 16 }} className="w-full">
            <AccountCardOnly height="480px" cardWidth={210} />
          </motion.div>
          <h2 id="setup-card-title" className="font-display text-h2 font-[700] leading-tight">{name ? `${name}, your Wisdawn account is ready` : "Your Wisdawn account is ready"}</h2>
          <p className="text-small font-semibold text-white/75">{handle ? `@${handle} is yours. ` : ""}Friends add you by scanning your card. It opens only with your Face ID or passkey.</p>
          <button type="button" onClick={onStart} autoFocus className="mt-2 inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 font-bold text-[#121a5c] shadow-[0_14px_30px_-12px_rgb(80_100_255/0.8)] transition-transform active:scale-95">
            Start Wisdawn <ArrowRight className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    );
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="setup-progress-title" className="fixed inset-0 z-[110] grid place-items-center bg-[#050816]/70 p-5 backdrop-blur-xl">
      <div className="glass w-full max-w-md rounded-[30px] p-6 sm:p-7">
        <h2 id="setup-progress-title" className="font-display text-h2 font-[700] leading-tight">
          {name ? `Setting up Wisdawn for ${name}` : "Setting up Wisdawn"}
        </h2>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={done} aria-label="Setup progress">
          <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${(done / steps.length) * 100}%` }} />
        </div>
        <ol className="mt-5 grid gap-2.5" aria-live="polite">
          {steps.map((s) => (
            <li key={s.id} className={cn("flex items-start gap-3 text-small font-semibold", s.state === "todo" ? "text-fg-3" : "text-fg")}>
              <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full", s.state === "done" ? "bg-good text-white" : s.state === "doing" ? "text-ink" : "bg-muted")} aria-hidden>
                {s.state === "done" ? <Check className="size-3.5" strokeWidth={3} /> : s.state === "doing" ? <Loader2 className="size-4 animate-spin" /> : null}
              </span>
              <span className="min-w-0 flex-1">
                {s.label}
                {s.note ? <span className="block text-caption text-fg-3">{s.note}</span> : null}
                <span className="sr-only">{s.state === "done" ? ", done" : s.state === "doing" ? ", in progress" : ", waiting"}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

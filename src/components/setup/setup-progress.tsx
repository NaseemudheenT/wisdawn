"use client";

import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type SetupStep = { id: string; label: string; state: "todo" | "doing" | "done"; note?: string };

/**
 * Shown while a new learner's Wisdawn is set up. Every line is a real step running in order (setup-form.tsx
 * `finish`): nothing is ticked until its work has finished, and a step that could not run says so.
 */
export function SetupProgress({ steps, name }: { steps: SetupStep[]; name: string }) {
  const done = steps.filter((s) => s.state === "done").length;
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

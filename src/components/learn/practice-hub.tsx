"use client";

import Link from "next/link";
import { Dumbbell, Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import { labs } from "@/data/library";
import { useLearner } from "@/lib/learner-store";
import { GlowIcon } from "@/components/art/objects";
import { labVisual } from "@/components/art/skill-icons";
import { practicePool } from "@/components/lesson/practice";

/** Practice hub: one mixed session plus a lab per skill, each using questions from finished lessons. */
export function PracticeHub() {
  const s = useLearner();
  if (!s) return <div className="h-96 animate-pulse rounded-xl bg-subtle" aria-busy="true" />;
  const mixed = practicePool(s).length;
  return (
    <>
      <section className="mb-8 flex flex-col gap-5 overflow-hidden rounded-xl bg-[linear-gradient(120deg,#ff8a1f,#ffb84d)] p-6 text-white shadow-[0_6px_0_#c4620a] sm:flex-row sm:items-center">
        <GlowIcon tone="gold" size={64}>
          <Dumbbell className="size-full" aria-hidden />
        </GlowIcon>
        <div className="flex-1">
          <h2 className="font-display text-h2 font-[700]">Mixed practice</h2>
          <p className="font-semibold text-white/90">{mixed ? "Ten questions from everything you have learned so far." : "Finish your first lesson to unlock practice."}</p>
        </div>
        {mixed ? (
          <Link href="/practice-session" className="inline-flex h-12 items-center justify-center rounded-xl bg-white px-6 font-display font-[700] text-[#c4620a] shadow-[0_4px_0_rgb(0_0_0/0.18)] transition-transform active:translate-y-[3px] active:shadow-none">
            Start practice
          </Link>
        ) : (
          <Link href="/learn" className="inline-flex h-12 items-center justify-center rounded-xl bg-white/25 px-6 font-bold">
            Go to lessons
          </Link>
        )}
      </section>
      <h2 className="mb-4 font-display text-h2 font-[600]">Skill labs</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {labs.map((lab) => {
          const v = labVisual[lab.id];
          const Icon = v.icon;
          const n = practicePool(s, lab.skill).length;
          return (
            <li key={lab.id}>
              <Link
                href={n ? `/practice-session/${lab.id}` : "/learn"}
                data-tilt="10"
                className={cn("glass group relative flex h-full flex-col items-center gap-3 rounded-xl px-3 py-6 text-center transition-all hover:-translate-y-0.5 hover:border-line-strong", !n && "opacity-70")}
              >
                <span className={cn(!n && "grayscale")}>
                  <GlowIcon tone={v.tone} size={64} className="transition-transform group-hover:scale-105">
                    <Icon className="size-full" aria-hidden />
                  </GlowIcon>
                </span>
                <span className="font-display text-body font-[600] leading-tight">{lab.name}</span>
                <span className="flex items-center gap-1 text-caption font-bold text-fg-2">
                  {n ? `${n} questions ready` : <><Lock className="size-3.5" aria-hidden /> Unlocks with lessons</>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

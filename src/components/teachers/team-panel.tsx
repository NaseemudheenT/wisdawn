"use client";

import Link from "next/link";
import { ArrowRight, CalendarCheck, GraduationCap, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { TEACHER_LIST, TEACHERS, type TeacherId } from "@/lib/teachers";
import { WisOrb } from "@/components/wis/orb";
import { TeacherPortrait } from "./teacher-portrait";
import { TeacherScene } from "./teaching-team";

/**
 * Wis AI's "Your AI learning team" panel: tabs and picture cards for Wis (the orb, never a robot) and the three AI
 * teachers, each with Chat now, and the advisor card that turns Wis into your study planner.
 */
export function TeamPanel({ teacher, onPick, onAdvisor }: { teacher: TeacherId | null; onPick: (t: TeacherId | null) => void; onAdvisor: () => void }) {
  const cards: { id: TeacherId | null; name: string; line: string }[] = [
    { id: null, name: "Wis", line: "Your personal AI assistant" },
    ...TEACHER_LIST.map((t) => ({ id: t.id, name: t.name, line: t.role })),
  ];
  return (
    <section className="glass relative overflow-hidden rounded-[32px] p-4 sm:p-6" aria-labelledby="team-panel-h">
      <div className="text-center">
        <h1 id="team-panel-h" className="inline-flex items-center gap-2 font-display text-[34px] font-[750] leading-none">
          <Sparkles className="size-7 text-[#F5C451]" aria-hidden /> Wis
        </h1>
        <p className="mt-1 text-small font-semibold text-fg-2">Your AI learning team</p>
      </div>
      <div className="mx-auto mt-4 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-subtle/70 p-1" role="tablist" aria-label="Who helps you">
        {cards.map((c) => (
          <button key={c.name} type="button" role="tab" aria-selected={teacher === c.id} onClick={() => onPick(c.id)} className={cn("h-9 shrink-0 rounded-full px-4 text-small font-bold transition-colors", teacher === c.id ? "bg-brand text-white shadow-[0_6px_18px_-8px_rgb(37_99_235/0.9)]" : "text-fg-2 hover:text-fg")}>
            {c.name}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => {
          const on = teacher === c.id;
          return (
            <motion.div
              key={c.name}
              whileHover={{ y: -3 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              className={cn("group relative flex flex-col overflow-hidden rounded-[22px] text-left ring-1 transition-shadow", on ? "ring-2 ring-[#60A5FA] shadow-[0_12px_34px_-14px_rgb(59_130_246/0.9)]" : "ring-white/10 hover:ring-white/25")}
            >
              <button type="button" onClick={() => onPick(c.id)} className="relative block h-[150px] overflow-hidden" aria-pressed={on} aria-label={`Chat with ${c.name}, ${c.line}`}>
                {c.id ? (
                  <>
                    <TeacherScene id={c.id} />
                    <span className="absolute inset-x-0 bottom-0 flex justify-center">
                      <TeacherPortrait id={c.id} mood={on ? "speaking" : "idle"} size={118} />
                    </span>
                  </>
                ) : (
                  <span className="grid size-full place-items-center bg-[radial-gradient(120%_90%_at_50%_0%,#252a7a_0%,#0c0f33_60%,#05070f_100%)]">
                    <WisOrb state={on ? "speaking" : "idle"} size={86} />
                  </span>
                )}
              </button>
              <span className="flex flex-1 flex-col bg-[#0b1233] p-3 text-white">
                <span className="font-display text-[18px] font-bold leading-none">{c.name}</span>
                <span className="mt-1 text-[12.5px] font-semibold leading-snug text-white/70">{c.line}</span>
                <span className="mt-3 flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => onPick(c.id)} className={cn("inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-bold", on ? "bg-white text-[#0b1026]" : "bg-[linear-gradient(135deg,#3B82F6,#4338CA)] text-white")}>
                    {on ? "Chatting" : "Chat now"} <ArrowRight className="size-3.5" aria-hidden />
                  </button>
                  {c.id ? (
                    <Link href={`/classroom?teacher=${c.id}`} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#F5C451] px-3 text-[12.5px] font-extrabold text-[#2a1d00]">
                      <GraduationCap className="size-3.5" aria-hidden /> Join class
                    </Link>
                  ) : null}
                </span>
              </span>
            </motion.div>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-4 rounded-[22px] bg-[linear-gradient(120deg,#101a4d,#0a0f2e)] p-4 text-white ring-1 ring-white/10">
        <span className="-my-4 -ml-2 shrink-0">
          <WisOrb state="idle" size={64} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[20px] font-bold leading-tight">Advisor</span>
          <span className="block text-small font-semibold text-white/75">Plan your studies and reach your goals. Wis organises sessions with {TEACHERS.luna.name}, {TEACHERS.nova.name} and {TEACHERS.ella.name}, and you approve the plan.</span>
        </span>
        <button type="button" onClick={onAdvisor} className="inline-flex h-11 items-center gap-2 rounded-full bg-[linear-gradient(135deg,#3B82F6,#6366F1)] px-5 text-small font-bold text-white shadow-[0_10px_26px_-12px_rgb(99_102_241/0.9)] transition-transform active:scale-[0.97]">
          <CalendarCheck className="size-4" aria-hidden /> Talk now
        </button>
      </div>
    </section>
  );
}

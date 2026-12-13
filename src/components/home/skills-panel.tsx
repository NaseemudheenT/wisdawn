"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { Brain as BrainIcon, CalendarClock } from "lucide-react";
import type { Skill } from "@/data/types";
import { skillMeta } from "@/data/curriculum";
import { dueItems, MASTERY, MISTAKE_INFO, skillState, useBrain, weakestSkill, type MistakeType } from "@/lib/learning-engine";
import { cn } from "@/lib/cn";

const ORDER: Skill[] = ["listening", "reading", "speaking", "writing", "grammar", "vocabulary", "pronunciation", "spelling"];
const STATE_TONE: Record<(typeof MASTERY)[number], string> = {
  "Not introduced": "bg-fg/10 text-fg-3",
  Learning: "bg-info/15 text-info",
  Developing: "bg-warn/15 text-warn",
  "Nearly mastered": "bg-ink/15 text-ink",
  Mastered: "bg-ok/15 text-ok",
  "Needs revision": "bg-bad/15 text-bad",
};

/**
 * What the learner can really do, from the learning brain: each skill's mastery state (built from answers
 * across days, separate from XP), how many items are due to be remembered today, the most common kind of
 * mistake, and the one thing to practise next.
 */
const noop = () => () => {};

export function SkillsPanel() {
  const brain = useBrain();
  // Memory decay depends on the time now, so the panel is worked out in the browser only.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  if (!ready) return <div className="glass h-64 animate-pulse rounded-xl" aria-busy="true" />;
  const due = dueItems(brain).length;
  const weak = weakestSkill(brain);
  const topMistake = (Object.entries(brain.mistakes) as [MistakeType, number][]).sort((a, b) => b[1] - a[1])[0];
  const any = Object.keys(brain.skills).length > 0;

  return (
    <section aria-labelledby="skills-h" className="glass rounded-xl p-5">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="grid size-10 place-items-center rounded-2xl bg-[linear-gradient(160deg,#6a4bf0,#2a1f86)] text-white">
          <BrainIcon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="skills-h" className="font-display text-h3 font-[650]">
            What you can do
          </h2>
          <p className="text-small font-semibold text-fg-2">Mastery from your answers over time, not from points.</p>
        </div>
        <Link href="/review" className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-small font-bold text-white">
          <CalendarClock className="size-4" aria-hidden />
          {due ? `${due} to remember today` : "Smart review"}
        </Link>
      </div>
      {any ? (
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {ORDER.map((k, i) => {
            const st = skillState(brain.skills[k], brain, k);
            const pct = Math.round((brain.skills[k]?.ewma ?? 0) * 100);
            return (
              <li key={k} className="rounded-xl bg-subtle px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">{skillMeta[k].label}</span>
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", STATE_TONE[st.state])}>{st.state}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-fg/10" aria-hidden>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: skillMeta[k].color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${st.state === "Not introduced" ? 0 : Math.max(6, pct)}%` }}
                    transition={{ delay: 0.05 * i, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl bg-subtle p-4 text-small font-semibold text-fg-2">
          Finish a lesson and Wisdawn starts to map your skills: listening, reading, speaking, writing, grammar, vocabulary,
          pronunciation and spelling.
        </p>
      )}
      {weak || topMistake ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {weak ? (
            <p className="rounded-xl border border-line p-3 text-small">
              <span className="block font-bold">Practise next: {skillMeta[weak].label}</span>
              <span className="text-fg-2">It is your weakest skill right now, so your next practice leans on it.</span>
            </p>
          ) : null}
          {topMistake ? (
            <p className="rounded-xl border border-line p-3 text-small">
              <span className="block font-bold">Most common slip: {MISTAKE_INFO[topMistake[0]].name}</span>
              <span className="text-fg-2">{MISTAKE_INFO[topMistake[0]].tip}</span>
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

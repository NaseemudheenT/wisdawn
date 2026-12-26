"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CalendarClock, Check, Gift, Trophy, Zap } from "lucide-react";
import { claim, useLearner } from "@/lib/learner-store";
import { weeklyEvent, type WeeklyEvent } from "@/lib/games";
import { useToast } from "@/components/ui/overlays";
import { useActiveCourse } from "@/lib/active-course";
import { CourseIcon } from "@/components/ui/glyph";
import { cn } from "@/lib/cn";

/** This week's event: one themed challenge, real progress, a countdown and a reward to claim when it is done. */
export function EventCard({ compact = false }: { compact?: boolean }) {
  const s = useLearner();
  const { toast } = useToast();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const t0 = window.setTimeout(() => setNow(new Date()), 0);
    const t = window.setInterval(() => setNow(new Date()), 60_000);
    return () => {
      window.clearTimeout(t0);
      window.clearInterval(t);
    };
  }, []);
  if (!s || !now) return null;
  const e: WeeklyEvent = weeklyEvent(s, now);
  const pct = Math.round((e.progress / e.target) * 100);
  const take = () => {
    if (claim(e.key, e.reward)) toast({ title: `${e.title} complete`, body: `+${e.reward} quills for this week's event.`, tone: "ok" });
  };
  return (
    <section className={cn("relative overflow-hidden rounded-3xl text-white shadow-[0_18px_40px_-22px_rgb(20_24_60/0.7)]", compact ? "p-4" : "p-5 sm:p-6")} style={{ background: `linear-gradient(135deg, ${e.tone[0]}, ${e.tone[1]})` }}>
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-white/15 blur-2xl" />
      <div className="relative flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/20">
          <Trophy className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-caption font-bold text-white/80">This week&apos;s event</p>
          <h2 className={cn("font-display font-[800] leading-tight", compact ? "text-[1.15rem]" : "text-h3")}>{e.title}</h2>
          <p className="font-semibold text-white/90">{e.goal}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-black/15 px-2.5 py-1 text-caption font-bold">
          <CalendarClock className="size-3.5" aria-hidden /> {e.endsIn}
        </span>
      </div>
      <div className="relative mt-4 h-3 overflow-hidden rounded-full bg-black/15" role="progressbar" aria-valuenow={e.progress} aria-valuemin={0} aria-valuemax={e.target} aria-label={`${e.title}: ${e.progress} of ${e.target}`}>
        <motion.div className="absolute inset-y-0 left-0 rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ type: "spring", stiffness: 80, damping: 18 }} />
      </div>
      <div className="relative mt-3 flex items-center justify-between gap-3">
        <span className="font-display font-[800] tabular">
          {e.progress.toLocaleString("en-GB")} / {e.target.toLocaleString("en-GB")}
        </span>
        {e.claimed ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/25 px-3 py-1.5 text-small font-bold">
            <Check className="size-4" aria-hidden /> Reward claimed
          </span>
        ) : e.done ? (
          <button type="button" onClick={take} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-small font-bold text-[#1b2150] shadow-md">
            <Gift className="size-4" aria-hidden /> Claim +{e.reward}
          </button>
        ) : (
          <span className="text-small font-bold text-white/85">Reward: +{e.reward} quills</span>
        )}
      </div>
    </section>
  );
}

/** The Speed Round card for the Practice page: the course, its best score and a big play button. */
export function SpeedRoundCard() {
  const s = useLearner();
  const course = useActiveCourse();
  if (!s) return null;
  const best = s.games?.best[course.id] ?? 0;
  return (
    <Link href="/games/speed" className="group relative flex items-center gap-4 overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#1b2150,#3552f0)] p-5 text-white shadow-[0_18px_40px_-22px_rgb(20_24_60/0.8)] transition-transform hover:-translate-y-0.5 sm:p-6">
      <span aria-hidden className="pointer-events-none absolute -bottom-12 -left-8 size-40 rounded-full bg-[#7a4dff]/40 blur-2xl" />
      <span className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(145deg,#ff7a3d,#ffb35c)] shadow-[0_10px_24px_-10px_rgb(255_122_61/0.9)] transition-transform group-hover:scale-105">
        <Zap className="size-7" aria-hidden />
        <span className="absolute -bottom-1.5 -right-1.5 grid size-7 place-items-center rounded-lg bg-white">
          <CourseIcon id={course.id} size={15} />
        </span>
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block text-caption font-bold text-white/70">Game</span>
        <span className="block font-display text-h3 font-[800] leading-tight">Speed Round</span>
        <span className="block font-semibold text-white/85">60 seconds of {course.name}. Combos up to x3.</span>
      </span>
      <span className="relative grid shrink-0 justify-items-center rounded-2xl bg-white/12 px-3 py-2">
        <span className="text-caption font-bold text-white/70">Best</span>
        <span className="font-display text-h3 font-[800] tabular">{best}</span>
      </span>
    </Link>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookOpen, BookOpenText, Check, Dumbbell, Lock, Star, Trophy as TrophyIcon, Zap } from "lucide-react";
import { cn } from "@/lib/cn";
import type { LessonRef, Unit } from "@/data/types";
import { useLearner, type LearnerState } from "@/lib/learner-store";
import { levelProgress, liveUnits } from "@/lib/progress";
import { TutorBot } from "@/components/art/objects";
import { GoalRing, LeagueCard, MissionsCard, StreakCard, UnitChest } from "@/components/home/rail";

/* Each unit has its own colour, like chapters in a guidebook. */
const palette = [
  { from: "#7c4dff", to: "#5b6cff", edge: "#4a2fc7" },
  { from: "#18b67e", to: "#2fcf9a", edge: "#0f8a5e" },
  { from: "#1f9cf0", to: "#45b8ff", edge: "#1272b8" },
  { from: "#ef5da8", to: "#ff7fbf", edge: "#b83a7d" },
  { from: "#ff8a1f", to: "#ffab4a", edge: "#c4620a" },
  { from: "#13b5c9", to: "#3fd3e0", edge: "#0b8594" },
  { from: "#e8434f", to: "#ff6b72", edge: "#b02a34" },
  { from: "#8b5cf6", to: "#b07cff", edge: "#6438c9" },
];

const offsets = [0, 52, 84, 52, 0, -52, -84, -52];

function NodeIcon({ lesson }: { lesson: LessonRef }) {
  if (lesson.status === "locked") return <Lock className="size-7" strokeWidth={2.6} aria-hidden />;
  if (lesson.status === "done" && lesson.kind === "lesson") return <Check className="size-9" strokeWidth={3.4} aria-hidden />;
  const Icon = lesson.kind === "exam" ? TrophyIcon : lesson.kind === "mastery" ? Star : lesson.kind === "story" ? BookOpenText : lesson.kind === "practice" ? Dumbbell : Star;
  return <Icon className="size-8" strokeWidth={2.6} fill={lesson.kind === "mastery" || lesson.kind === "lesson" ? "currentColor" : "none"} aria-hidden />;
}

const kindLabel: Record<LessonRef["kind"], string> = { lesson: "Lesson", practice: "Practice", story: "Story", mastery: "Mastery challenge", exam: "Unit exam" };

function PathNode({ lesson, colour, offset, open, onOpen }: { lesson: LessonRef; colour: (typeof palette)[number]; offset: number; open: boolean; onOpen: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const locked = lesson.status === "locked";
  const current = lesson.status === "current";
  const big = lesson.kind === "exam" || lesson.kind === "mastery";
  const size = big ? 84 : 72;
  const bg = locked ? undefined : `linear-gradient(160deg, ${colour.from}, ${colour.to})`;

  useEffect(() => {
    if (current) ref.current?.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior });
  }, [current]);

  return (
    <div ref={ref} className="relative flex justify-center" style={{ transform: `translateX(${offset}px)` }}>
      {current ? (
        <span className="absolute -top-11 z-10 animate-[bounce_1.6s_ease-in-out_infinite] rounded-xl border-2 border-line-strong bg-elevated px-3.5 py-1.5 font-display text-body font-[700] text-ink shadow-[0_4px_0_var(--line-strong)]">
          Start
          <span className="absolute -bottom-[7px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-line-strong bg-elevated" />
        </span>
      ) : null}
      <button
        type="button"
        onClick={onOpen}
        aria-expanded={open}
        aria-label={`${lesson.title}, ${kindLabel[lesson.kind]}${locked ? ", locked" : lesson.status === "done" ? ", completed" : ""}`}
        className={cn(
          "relative grid place-items-center rounded-full text-white transition-transform duration-100 active:translate-y-[6px]",
          locked && "bg-muted text-fg-3",
          current && "ring-[6px] ring-ink/25",
        )}
        style={{
          width: size,
          height: size,
          background: bg,
          boxShadow: locked ? "0 7px 0 var(--line-strong)" : `0 7px 0 ${colour.edge}, inset 0 3px 0 rgb(255 255 255 / 0.35)`,
        }}
      >
        {locked ? null : <span className="pointer-events-none absolute inset-x-3 top-2 h-1/3 rounded-full bg-white/25" aria-hidden />}
        <NodeIcon lesson={lesson} />
      </button>

      {open ? (
        <div className="absolute top-[calc(100%+14px)] z-20 w-72 animate-rise rounded-2xl p-4 text-white shadow-[0_20px_40px_-12px_rgb(0_0_0/0.5)]" style={{ background: locked ? "var(--elevated)" : `linear-gradient(160deg, ${colour.from}, ${colour.to})`, color: locked ? "var(--fg)" : "white" }} role="dialog" aria-label={lesson.title}>
          <span className="absolute -top-2 left-1/2 size-4 -translate-x-1/2 rotate-45" style={{ background: locked ? "var(--elevated)" : colour.from }} />
          <p className="font-display text-h3 font-[700] leading-tight">{lesson.title}</p>
          <p className={cn("mt-1 text-small font-semibold", locked ? "text-fg-2" : "text-white/85")}>
            {locked ? "Finish the lessons before this one to unlock it." : `${kindLabel[lesson.kind]}, about ${lesson.minutes} min`}
          </p>
          {locked ? null : (
            <button
              type="button"
              onClick={() => router.push(`/lesson/${lesson.id}`)}
              className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white font-display text-body font-[700] shadow-[0_4px_0_rgb(0_0_0/0.18)] transition-transform active:translate-y-[3px] active:shadow-none"
              style={{ color: colour.edge }}
            >
              {lesson.status === "done" ? "Practise again" : "Start"}
              <span className="flex items-center gap-0.5 text-small">
                <Zap className="size-4" fill="currentColor" aria-hidden />+{lesson.xp} XP
              </span>
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}

function UnitBlock({ unit, index, s, open, setOpen }: { unit: Unit; index: number; s: LearnerState; open: string | null; setOpen: (id: string | null) => void }) {
  const colour = palette[index % palette.length];
  const lessons = unit.chapters.flatMap((c) => c.lessons);
  const done = lessons.filter((l) => l.status === "done").length;
  const currentIdx = lessons.findIndex((l) => l.status === "current");
  return (
    <section aria-labelledby={`${unit.id}-h`} className="mb-16">
      <div className="sticky top-[76px] z-20 mb-20 flex items-center gap-4 rounded-2xl px-5 py-4 text-white shadow-[0_6px_0_var(--edge)]" style={{ background: `linear-gradient(120deg, ${colour.from}, ${colour.to})`, ["--edge" as string]: colour.edge }}>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-small font-bold text-white/85">
            Unit {unit.number}
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-caption tabular">
              {done}/{lessons.length}
            </span>
          </p>
          <h2 id={`${unit.id}-h`} className="truncate font-display text-h2 font-[700]">
            {unit.title}
          </h2>
        </div>
        <Link href={`/learn/unit/${unit.id}`} className="flex h-11 shrink-0 items-center gap-2 rounded-xl border-2 border-white/40 px-4 font-bold transition-colors hover:bg-white/15">
          <BookOpen className="size-5" aria-hidden />
          <span className="hidden sm:inline">Guide</span>
        </Link>
      </div>
      <div className="relative flex flex-col items-center gap-7">
        {lessons.map((l, i) => (
          <div key={l.id} className="relative">
            <PathNode lesson={l} colour={colour} offset={offsets[i % offsets.length]} open={open === l.id} onOpen={() => setOpen(open === l.id ? null : l.id)} />
            {i === currentIdx ? (
              <div className="pointer-events-none absolute top-0 hidden md:block" style={{ left: offsets[i % offsets.length] > 0 ? -170 : 120 }} aria-hidden>
                <TutorBot size={92} className="animate-float" />
              </div>
            ) : null}
          </div>
        ))}
        <UnitChest unitId={unit.id} ready={done === lessons.length} s={s} />
      </div>
    </section>
  );
}

export function LearnView() {
  const s = useLearner();
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[aria-expanded], [role=dialog]")) setOpen(null);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  if (!s) return <div className="h-[60vh] animate-pulse rounded-xl bg-subtle" aria-busy="true" />;
  const units = liveUnits(s);
  const progress = levelProgress(s);

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <div className="glass mb-10 flex items-center gap-4 rounded-xl p-4">
          <span className="grid size-12 place-items-center rounded-xl bg-[linear-gradient(160deg,#18b67e,#2fcf9a)] font-display text-small font-[700] text-white shadow-[0_4px_0_#0f8a5e]">A0</span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-h3 font-[600]">Pre-A1 Foundations</p>
            <div className="mt-1 flex items-center gap-3">
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-[linear-gradient(90deg,#18b67e,#2fcf9a)]" style={{ width: `${Math.max(progress, 2)}%` }} />
              </div>
              <span className="text-small font-bold text-fg-2 tabular">{progress}%</span>
            </div>
          </div>
          <Link href="/learn/levels" className="hidden h-10 items-center rounded-xl border-2 border-line px-4 text-small font-bold text-fg-2 hover:border-line-strong hover:text-fg sm:flex">
            All levels
          </Link>
        </div>
        <div className="mx-auto max-w-xl">
          {units.map((u, i) => (
            <UnitBlock key={u.id} unit={u} index={i} s={s} open={open} setOpen={setOpen} />
          ))}
          <div className="glass rounded-xl p-6 text-center">
            <p className="font-display text-h3 font-[600]">A1 Beginner is next</p>
            <p className="mt-1 text-small text-fg-2">New units open as the course grows. Finish Pre-A1 to be ready.</p>
          </div>
        </div>
      </div>
      <aside className="hidden h-fit flex-col gap-5 xl:sticky xl:top-24 xl:flex">
        <StreakCard s={s} />
        <GoalRing s={s} />
        <MissionsCard s={s} />
        <LeagueCard s={s} />
      </aside>
    </div>
  );
}

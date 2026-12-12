"use client";

import Link from "next/link";
import { BookmarkButton } from "@/components/tools/notebook";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookOpen, BookOpenText, Check, ChevronDown, Dumbbell, Lock, Star, Target, Trophy as TrophyIcon, Zap } from "lucide-react";
import { cn } from "@/lib/cn";
import type { LessonRef, Unit } from "@/data/types";
import { useLearner, type LearnerState } from "@/lib/learner-store";
import { levels } from "@/data/curriculum";
import type { Level } from "@/data/types";
import { levelProgress, levelStatus, liveUnits } from "@/lib/progress";
import { TutorBot } from "@/components/art/objects";
import { GoalRing, LeagueCard, MissionsCard, StreakCard, UnitChest } from "@/components/home/rail";

/* Each unit has its own colour, like the cloth bindings of a guidebook series: deep, rich tones. */
const palette = [
  { from: "#4b36d6", to: "#6a55ee", edge: "#2c1f8f", hi: "#b8acff" },
  { from: "#0f8a66", to: "#1bae83", edge: "#09583f", hi: "#8fe6c8" },
  { from: "#1668b3", to: "#2589dc", edge: "#0d4579", hi: "#9fd0ff" },
  { from: "#2d4470", to: "#43629c", edge: "#1a2846", hi: "#b4ccf5" },
  { from: "#b9661c", to: "#dc8a34", edge: "#7c410f", hi: "#ffd5a1" },
  { from: "#0f7884", to: "#1a9ea9", edge: "#09505a", hi: "#98e7ee" },
  { from: "#b4232f", to: "#d63b46", edge: "#7a141c", hi: "#ffadb2" },
  { from: "#6232b4", to: "#8252dc", edge: "#3f1d7a", hi: "#d4baff" },
];

const offsets = [0, 52, 84, 52, 0, -52, -84, -52];

function NodeIcon({ lesson }: { lesson: LessonRef }) {
  if (lesson.status === "locked") return <Lock className="size-7" strokeWidth={2.6} aria-hidden />;
  if (lesson.status === "done" && lesson.kind === "lesson") return <Check className="size-9" strokeWidth={3.4} aria-hidden />;
  const Icon = lesson.kind === "exam" ? TrophyIcon : lesson.kind === "mastery" ? Star : lesson.kind === "story" ? BookOpenText : lesson.kind === "practice" ? Dumbbell : lesson.kind === "task" ? Target : Star;
  return <Icon className="size-8" strokeWidth={2.6} fill={lesson.kind === "mastery" || lesson.kind === "lesson" ? "currentColor" : "none"} aria-hidden />;
}

const kindLabel: Record<LessonRef["kind"], string> = { lesson: "Lesson", practice: "Practice", story: "Story", mastery: "Mastery challenge", exam: "Unit test", task: "Real-world task" };

function PathNode({ lesson, colour, offset, open, onOpen }: { lesson: LessonRef; colour: (typeof palette)[number]; offset: number; open: boolean; onOpen: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const locked = lesson.status === "locked";
  const current = lesson.status === "current";
  const big = lesson.kind === "exam" || lesson.kind === "mastery";
  const size = big ? 84 : 72;
  // Glass buttons: tinted, see-through colour with a 3D edge underneath, as on Duolingo's path.
  // Locked lessons are clear frosted glass, the same by morning, day, evening and night.
  const bg = locked
    ? "linear-gradient(180deg, rgb(255 255 255 / 0.5) 0%, rgb(255 255 255 / 0.2) 55%, rgb(220 230 255 / 0.16) 100%)"
    : `linear-gradient(180deg, color-mix(in srgb, ${colour.hi} 70%, transparent) 0%, color-mix(in srgb, ${colour.to} 82%, transparent) 38%, color-mix(in srgb, ${colour.from} 92%, transparent) 100%)`;

  useEffect(() => {
    if (current) ref.current?.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior });
  }, [current]);

  return (
    // Each node is its own stacking context (it is shifted with transform), so the open one is lifted
    // above the nodes below it; otherwise its start card would slide behind their buttons.
    <div ref={ref} className="relative flex justify-center" style={{ transform: `translateX(${offset}px)`, zIndex: open ? 50 : current ? 2 : 1 }}>
      {current ? (
        <span className="absolute -top-11 z-10 animate-float rounded-xl border border-line-strong bg-elevated px-3.5 py-1.5 text-small font-bold tracking-wide text-fg shadow-[0_10px_24px_-10px_rgb(0_0_0/0.55)]">
          Start
          <span className="absolute -bottom-[6px] left-1/2 size-3 -translate-x-1/2 rotate-45 border-b border-r border-line-strong bg-elevated" />
        </span>
      ) : null}
      <button
        type="button"
        onClick={onOpen}
        aria-expanded={open}
        aria-label={`${lesson.title}, ${kindLabel[lesson.kind]}${locked ? ", locked" : lesson.status === "done" ? ", completed" : ""}`}
        className={cn(
          "relative grid place-items-center rounded-full text-white transition-transform duration-100 hover:-translate-y-0.5 active:translate-y-[4px]",
          locked && "text-white [&_svg]:drop-shadow-[0_1px_2px_rgb(20_30_80/0.6)]",
          current && "ring-[5px] ring-offset-4 ring-offset-transparent",
        )}
        style={{
          width: size,
          height: size,
          background: bg,
          ["--tw-ring-color" as string]: current ? `color-mix(in srgb, ${colour.to} 45%, transparent)` : undefined,
          boxShadow: locked
            ? "inset 0 2px 0 rgb(255 255 255 / 0.75), inset 0 0 0 1.5px rgb(255 255 255 / 0.55), inset 0 -8px 14px rgb(40 60 140 / 0.18), 0 6px 0 rgb(40 60 140 / 0.28), 0 18px 26px -12px rgb(10 20 60 / 0.45)"
            : `inset 0 2px 0 rgb(255 255 255 / 0.55), inset 0 0 0 1.5px rgb(255 255 255 / 0.28), inset 0 -8px 14px ${colour.edge}88, 0 6px 0 ${colour.edge}, 0 0 26px -4px ${colour.to}aa, 0 18px 26px -12px rgb(0 0 0 / 0.5)`,
          backdropFilter: "blur(10px) saturate(160%)",
          WebkitBackdropFilter: "blur(10px) saturate(160%)",
        }}
      >
        <span className="pointer-events-none absolute inset-x-[12%] top-[6%] h-[42%] rounded-[50%] bg-[linear-gradient(180deg,rgb(255_255_255/0.62),rgb(255_255_255/0.05))]" aria-hidden />
        <span className="drop-shadow-[0_2px_2px_rgb(0_0_0/0.35)]">
          <NodeIcon lesson={lesson} />
        </span>
      </button>

      {open ? (
        <div className="absolute top-[calc(100%+14px)] z-20 w-72 animate-rise rounded-2xl p-4 text-white shadow-[0_20px_40px_-12px_rgb(0_0_0/0.5)]" style={{ background: locked ? "var(--elevated)" : `linear-gradient(160deg, ${colour.from}, ${colour.to})`, color: locked ? "var(--fg)" : "white" }} role="dialog" aria-label={lesson.title}>
          <span className="absolute -top-2 left-1/2 size-4 -translate-x-1/2 rotate-45" style={{ background: locked ? "var(--elevated)" : colour.from }} />
          <div className="flex items-start gap-2">
            <p className="flex-1 font-display text-h3 font-[700] leading-tight">{lesson.title}</p>
            {locked ? null : <BookmarkButton lessonId={lesson.id} className="-mr-1 -mt-1 size-9 shrink-0" />}
          </div>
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
      <div
        className="sticky top-[76px] z-20 mb-20 flex items-center gap-4 overflow-hidden rounded-2xl px-5 py-4 text-white shadow-[0_4px_0_var(--edge),0_18px_36px_-16px_rgb(0_0_0/0.6)]"
        style={{ background: `linear-gradient(115deg, ${colour.edge} 0%, ${colour.from} 38%, ${colour.to} 100%)`, ["--edge" as string]: colour.edge }}
      >
        <svg className="pointer-events-none absolute -right-6 -top-10 h-44 w-56 opacity-[0.16]" viewBox="0 0 200 160" aria-hidden>
          {[30, 52, 74, 96].map((r) => (
            <circle key={r} cx="150" cy="120" r={r} fill="none" stroke="#fff" strokeWidth="1.5" />
          ))}
          <circle cx="150" cy="120" r="16" fill="#fff" />
        </svg>
        <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/30" aria-hidden />
        <div className="relative min-w-0 flex-1">
          <p className="flex items-center gap-2 text-small font-bold text-white/85">
            Unit {unit.number}
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-caption tabular">
              {done}/{lessons.length}
            </span>
          </p>
          <h2 id={`${unit.id}-h`} className="truncate font-display text-h2 font-[600] tracking-[-0.01em]">
            {unit.title}
          </h2>
        </div>
        <Link href={`/learn/unit/${unit.id}`} className="relative flex h-11 shrink-0 items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-4 font-bold backdrop-blur-sm transition-colors hover:bg-white/20">
          <BookOpen className="size-5" aria-hidden />
          <span className="hidden sm:inline">Guide</span>
        </Link>
      </div>
      <div className="relative flex flex-col items-center gap-7">
        {lessons.map((l, i) => (
          <div key={l.id} className="relative">
            <PathNode lesson={l} colour={colour} offset={offsets[i % offsets.length]} open={open === l.id} onOpen={() => setOpen(open === l.id ? null : l.id)} />
            {i === currentIdx ? (
              <div className="pointer-events-none absolute -top-1 hidden w-52 md:block" style={{ left: offsets[i % offsets.length] > 0 ? -236 : 132 }} aria-hidden>
                <div className="glass flex items-center gap-3 rounded-2xl p-3 shadow-[0_16px_32px_-16px_rgb(0_0_0/0.5)]">
                  <TutorBot size={44} />
                  <div className="min-w-0">
                    <p className="text-caption font-bold text-fg-2">Up next · {l.minutes} min</p>
                    <p className="line-clamp-2 text-small font-bold leading-snug">{l.title}</p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ))}
        <UnitChest unitId={unit.id} ready={done === lessons.length} s={s} />
      </div>
    </section>
  );
}

function LevelBanner({ level, s, open, onToggle }: { level: Level; s: LearnerState; open: boolean; onToggle?: () => void }) {
  const status = levelStatus(s, level.id);
  const progress = levelProgress(s, level.id);
  const lessons = liveUnits(s).filter((u) => u.levelId === level.id).flatMap((u) => u.chapters.flatMap((c) => c.lessons)).length;
  return (
    <div className="glass mb-10 rounded-2xl p-5">
      <div className="flex items-center gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl font-display text-h3 font-[700] text-white shadow-[0_4px_0_rgb(0_0_0/0.25)]" style={{ background: `color-mix(in srgb, ${"var(--lv-" + (level.id === "pre-a1" ? "pre" : level.id) + ")"} 85%, #000)` }}>
          {level.code.replace("Pre-", "")}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-small font-bold text-fg-2">
            {level.code} · {status === "done" ? "Complete" : status === "current" ? "Your level now" : status === "soon" ? "Lessons in preparation" : `${lessons} lessons`}
          </p>
          <h2 className="font-display text-h2 font-[700] leading-tight">{level.name}</h2>
          {level.ready ? (
            <div className="mt-2 flex items-center gap-3">
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-[linear-gradient(90deg,#18b67e,#2fcf9a)]" style={{ width: `${Math.max(progress, 2)}%` }} />
              </div>
              <span className="text-small font-bold text-fg-2 tabular">{progress}%</span>
            </div>
          ) : (
            <p className="mt-1 text-small font-semibold text-fg-2">{level.summary}</p>
          )}
        </div>
        {onToggle ? (
          <button type="button" onClick={onToggle} aria-expanded={open} className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl border-2 border-line px-3 text-small font-bold text-fg-2 hover:border-line-strong hover:text-fg">
            Syllabus <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
          </button>
        ) : null}
      </div>
      {level.completionTask ? <p className="mt-4 rounded-xl bg-subtle px-4 py-3 text-small font-semibold text-fg-2"><span className="font-bold text-fg">Completion task: </span>{level.completionTask}</p> : null}
    </div>
  );
}

function SyllabusOutline({ level, s }: { level: Level; s: LearnerState }) {
  const list = liveUnits(s).filter((u) => u.levelId === level.id);
  return (
    <div className="mb-14 grid gap-3">
      {list.map((u) => (
        <div key={u.id} className="glass rounded-xl p-4">
          <p className="font-display text-h3 font-[600]">
            Unit {u.number}: {u.title}
          </p>
          <p className="mt-1 text-small font-semibold text-fg-2">{u.covers.join(" · ")}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {u.chapters.flatMap((c) => c.lessons).map((l) => (
              <li key={l.id} className="rounded-full bg-subtle px-3 py-1 text-caption font-bold text-fg-2">
                {l.title}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function LearnView() {
  const s = useLearner();
  const [open, setOpen] = useState<string | null>(null);
  const [outline, setOutline] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[aria-expanded], [role=dialog]")) setOpen(null);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  if (!s) return <div className="h-[60vh] animate-pulse rounded-xl bg-subtle" aria-busy="true" />;
  const all = liveUnits(s);

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <div className="mx-auto max-w-xl">
          {levels.map((lv) => {
            const units = all.filter((u) => u.levelId === lv.id);
            if (!lv.ready) {
              return (
                <section key={lv.id} aria-label={`${lv.code} ${lv.name}`}>
                  <LevelBanner level={lv} s={s} open={outline === lv.id} onToggle={() => setOutline(outline === lv.id ? null : lv.id)} />
                  {outline === lv.id ? <SyllabusOutline level={lv} s={s} /> : null}
                </section>
              );
            }
            return (
              <section key={lv.id} aria-label={`${lv.code} ${lv.name}`} id={`level-${lv.id}`}>
                <LevelBanner level={lv} s={s} open={false} />
                {units.map((u, i) => (
                  <UnitBlock key={u.id} unit={u} index={i + (lv.id === "a1" ? 3 : 0)} s={s} open={open} setOpen={setOpen} />
                ))}
              </section>
            );
          })}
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

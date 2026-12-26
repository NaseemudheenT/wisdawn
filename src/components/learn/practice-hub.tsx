"use client";

import { EventCard, SpeedRoundCard } from "./event-card";
import { useState } from "react";

import Link from "next/link";
import { ChessKnight, Dumbbell, Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import { labs } from "@/data/library";
import { useLearner } from "@/lib/learner-store";
import { GlowIcon } from "@/components/art/objects";
import { labVisual } from "@/components/art/skill-icons";
import { courseQuestions, labFits, practicePool } from "@/components/lesson/practice";
import { subjectById } from "@/data/subjects";
import { Lab } from "@/components/subjects/labs";
import { learnHref, useActiveCourse } from "@/lib/active-course";
import { Crown, Puzzle, Swords } from "lucide-react";
import { CourseIcon } from "@/components/ui/glyph";

/** Chess practice: puzzles, games and lessons on the royal board. */
function ChessPractice() {
  const items = [
    { href: "/chess?tab=puzzles", icon: Puzzle, title: "Puzzles", body: "Find the best move: tactics from mate-in-one up." },
    { href: "/chess?tab=play", icon: Swords, title: "Play the computer", body: "A full game at the level you choose." },
    { href: "/chess?tab=learn", icon: Crown, title: "Lessons", body: "From how the pieces move to openings and endgames." },
  ];
  return (
    <>
      <div className="mb-8">
        <EventCard />
      </div>
      <section className="mb-8 flex flex-col gap-5 overflow-hidden rounded-xl bg-[linear-gradient(120deg,#3a2a6e,#120c2e)] p-6 text-white sm:flex-row sm:items-center">
        <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white/10" aria-hidden>
          <ChessKnight className="size-9" />
        </span>
        <div className="flex-1">
          <h2 className="font-display text-h2 font-[700]">Chess practice</h2>
          <p className="font-semibold text-white/85">Sharpen your eye at the royal court.</p>
        </div>
      </section>
      <ul className="grid gap-3 sm:grid-cols-3">
        {items.map(({ href, icon: Icon, title, body }) => (
          <li key={href}>
            <Link href={href} className="glass group flex h-full flex-col gap-2 rounded-xl p-5">
              <Icon className="size-7 text-ink transition-transform group-hover:scale-110" aria-hidden />
              <span className="font-display text-h3 font-[650]">{title}</span>
              <span className="text-small text-fg-2">{body}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Practice for a real-life course: its hands-on labs, all in one place, plus its 3D world where there is one. */
function CoursePractice({ id }: { id: string }) {
  const sub = subjectById(id)!;
  const [open, setOpen] = useState<string | null>(null);
  const items = sub.units.flatMap((u) => u.lessons).filter((l) => l.lab);
  const world = id === "oceans" ? { href: "/explore/ocean", label: "Dive the ocean in 3D" } : id === "space" ? { href: "/explore/space", label: "Explore the Solar System in 3D" } : null;
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <SpeedRoundCard />
        <EventCard />
      </div>
      <section className="glass rounded-3xl p-6">
        <h2 className="font-display text-h2 font-[700]">
          <span aria-hidden>{sub.icon} </span>
          {sub.name}: practise by doing
        </h2>
        <p className="font-semibold text-fg-2">Change the numbers, run the experiment, see what happens. No tests: the labs are the practice.</p>
        {world ? (
          <Link href={world.href} className="mt-3 inline-flex h-11 items-center rounded-xl bg-brand px-5 font-bold text-white">
            {world.label}
          </Link>
        ) : null}
      </section>
      <ul className="grid gap-3">
        {items.map((l) => (
          <li key={l.id} className="glass rounded-3xl p-5">
            <button type="button" aria-expanded={open === l.id} onClick={() => setOpen(open === l.id ? null : l.id)} className="flex w-full items-center justify-between gap-3 text-left">
              <span>
                <span className="block font-display text-h3 font-[700]">{l.title}</span>
                <span className="block text-small font-semibold text-fg-2">Hands-on lab</span>
              </span>
              <span className="rounded-full bg-ink-soft px-3 py-1 text-small font-bold text-ink">{open === l.id ? "Close" : "Open lab"}</span>
            </button>
            {open === l.id && l.lab ? (
              <div className="mt-4">
                <Lab id={l.lab} />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Practice hub: one mixed session plus a lab per skill, each using questions from finished lessons. */
export function PracticeHub() {
  const s = useLearner();
  const active = useActiveCourse();
  if (!s) return <div className="h-96 animate-pulse rounded-xl bg-subtle" aria-busy="true" />;
  if (active.id === "chess") return <ChessPractice />;
  if (subjectById(active.id)) return <CoursePractice id={active.id} />;
  const mixed = practicePool(s, undefined, active.id).length;
  // Only the labs this course really has (no speaking lab for Python, for example).
  const has = courseQuestions(active.id);
  const courseLabs = labs.filter((lab) => has.some((e) => labFits(lab.skill, e)));
  return (
    <>
      <div className="mb-8 grid gap-4 lg:grid-cols-2">
        <SpeedRoundCard />
        <EventCard />
      </div>
      <section className="mb-8 flex flex-col gap-5 overflow-hidden rounded-xl bg-[linear-gradient(120deg,#ff8a1f,#ffb84d)] p-6 text-white shadow-[0_6px_0_#c4620a] sm:flex-row sm:items-center">
        <GlowIcon tone="gold" size={64}>
          <Dumbbell className="size-full" aria-hidden />
        </GlowIcon>
        <div className="flex-1">
          <h2 className="font-display text-h2 font-[700]">
            <CourseIcon id={active.id} size={18} className="mr-1.5" />
            {active.name} practice
          </h2>
          <p className="font-semibold text-white/90">
            {mixed ? `Ten questions from everything you have learned in ${active.name} so far.` : `Finish your first ${active.name} lesson to unlock practice.`}
          </p>
        </div>
        {mixed ? (
          <Link href="/practice-session" className="inline-flex h-12 items-center justify-center rounded-xl bg-white px-6 font-display font-[700] text-[#c4620a] shadow-[0_4px_0_rgb(0_0_0/0.18)] transition-transform active:translate-y-[3px] active:shadow-none">
            Start practice
          </Link>
        ) : (
          <Link href={learnHref(active)} className="inline-flex h-12 items-center justify-center rounded-xl bg-white/25 px-6 font-bold">
            Go to lessons
          </Link>
        )}
      </section>
      <h2 className="mb-4 font-display text-h2 font-[600]">Skill labs</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {courseLabs.map((lab) => {
          const v = labVisual[lab.id];
          const Icon = v.icon;
          const n = practicePool(s, lab.skill, active.id).length;
          return (
            <li key={lab.id}>
              <Link
                href={n ? `/practice-session/${lab.id}` : learnHref(active)}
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

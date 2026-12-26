"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CalendarCheck, ChessKnight, Puzzle, Zap, type LucideIcon } from "lucide-react";
import { useLearner } from "@/lib/learner-store";
import { useActiveCourse } from "@/lib/active-course";
import { dayKey } from "@/lib/dates";
import { EventCard } from "@/components/learn/event-card";
import { CourseIcon } from "@/components/ui/glyph";

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

type Game = { href: string; name: string; line: string; stat: string; icon: LucideIcon; tone: [string, string]; shadow: string };

/**
 * The games arcade: quick games made from the learner's own course, each with its record. Every game counts for
 * the streak, today's missions and this week's event.
 */
export function GamesHub() {
  const s = useLearner();
  const course = useActiveCourse();
  const reduce = useReducedMotion();
  const [day, setDay] = useState<string | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setDay(dayKey()), 0);
    return () => window.clearTimeout(t);
  }, []);
  if (!s || !day) return <div className="h-96 animate-pulse rounded-3xl bg-subtle" aria-busy="true" />;
  const g = s.games;
  const chess = course.id === "chess";
  const today = g?.daily?.[`${day}:${course.id}`];
  const dailyDays = new Set(Object.keys(g?.daily ?? {}).map((k) => k.split(":")[0])).size;
  const games: Game[] = [
    ...(chess
      ? []
      : [
          { href: "/games/speed", name: "Speed Round", line: `Sixty seconds of ${course.name}. Build a combo up to x3.`, stat: `Best ${g?.best[course.id] ?? 0}`, icon: Zap, tone: ["#ff7a3d", "#ffb35c"], shadow: "#b93a0b" } satisfies Game,
          { href: "/games/match", name: "Word Match", line: "Pair them up against the clock. Three stars for no mistakes.", stat: g?.match?.[course.id] ? `Fastest ${clock(g.match[course.id])}` : "No time yet", icon: Puzzle, tone: ["#2f6bff", "#3fd0ff"], shadow: "#16389a" } satisfies Game,
          { href: "/games/daily", name: "Daily Five", line: "Five questions, the same for everyone today. One try.", stat: today ? `Today ${today.right}/${today.of}` : "Today's five is waiting", icon: CalendarCheck, tone: ["#1fa64a", "#3fd0b0"], shadow: "#0d5c29" } satisfies Game,
        ]),
    { href: "/chess?tab=play", name: "Chess", line: "Puzzles and games against the computer on the royal board.", stat: "Play now", icon: ChessKnight, tone: ["#5b3df0", "#9a86ff"], shadow: "#2e1c8a" },
  ];

  return (
    <div className="grid gap-6 py-2">
      <header className="flex flex-wrap items-end gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[clamp(2rem,4vw,2.8rem)] font-[800] leading-tight">Games</h1>
          <p className="max-w-[60ch] font-semibold text-fg-2">Quick games made from your own course. Every game counts for your streak, today&apos;s missions and this week&apos;s event.</p>
        </div>
        <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-small font-bold">
          <CourseIcon id={course.id} size={20} /> {course.name}
        </span>
      </header>

      <EventCard />

      <section aria-label="Games" className="grid gap-4 sm:grid-cols-2">
        {games.map((x, i) => (
          <motion.div key={x.href} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Link
              href={x.href}
              className="group relative flex h-full min-h-44 flex-col justify-between overflow-hidden rounded-[28px] p-6 text-white transition-transform hover:-translate-y-1 active:translate-y-0"
              style={{ background: `linear-gradient(140deg, ${x.tone[0]}, ${x.tone[1]})`, boxShadow: `0 10px 0 ${x.shadow}, 0 24px 40px -24px ${x.shadow}` }}
            >
              <span aria-hidden className="pointer-events-none absolute -right-8 -top-8 size-40 rounded-full bg-white/15 blur-xl transition-transform duration-500 group-hover:scale-125" />
              <x.icon aria-hidden className="pointer-events-none absolute -bottom-6 -right-4 size-36 rotate-[-12deg] text-white/15 transition-transform duration-500 group-hover:rotate-0" />
              <span className="relative grid size-14 place-items-center rounded-2xl bg-white/20 shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]">
                <x.icon className="size-7" aria-hidden />
              </span>
              <span className="relative mt-4 grid gap-1">
                <span className="font-display text-[1.6rem] font-[800] leading-tight">{x.name}</span>
                <span className="max-w-[34ch] text-small font-semibold text-white/85">{x.line}</span>
                <span className="mt-2 w-fit rounded-full bg-black/20 px-3 py-1 text-caption font-bold">{x.stat}</span>
              </span>
            </Link>
          </motion.div>
        ))}
      </section>

      <section aria-label="Your games" className="glass grid grid-cols-2 gap-3 rounded-3xl p-5 sm:grid-cols-4">
        <Num label="Games played" value={String(g?.plays ?? 0)} />
        <Num label="Speed Rounds" value={String(g?.speedPlays ?? g?.plays ?? 0)} />
        <Num label="Played today" value={String(g?.day === day ? g.dayPlays : 0)} />
        <Num label="Daily Five days" value={String(dailyDays)} />
      </section>
    </div>
  );
}

function Num({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <p className="font-display text-h2 font-[800] tabular">{value}</p>
      <p className="text-caption font-bold text-fg-2">{label}</p>
    </div>
  );
}

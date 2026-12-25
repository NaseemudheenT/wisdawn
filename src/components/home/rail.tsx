"use client";

import { useLeague } from "@/lib/use-league";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Flame, Shield, Zap } from "lucide-react";
import { CreditIcon } from "@/components/art/symbols";
import { cn } from "@/lib/cn";
import { claim, type LearnerState } from "@/lib/learner-store";
import { dailyXpGoal, lastDays, league, liveStreak, missions, studiedToday, today, type LiveMission } from "@/lib/progress";
import { ProgressBar } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/overlays";
import { Chest } from "@/components/art/objects";
import { burstFrom } from "@/lib/confetti";
import { wisdawnScore } from "@/lib/score";
import { Flame as LiveFlame } from "@/components/art/flame";

export function RailCard({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("glass rounded-xl p-5", className)}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-display text-h3 font-[600]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Mission row with a progress bar and a claim button once it is complete. */
export function MissionRow({ m }: { m: LiveMission }) {
  const { toast } = useToast();
  return (
    <li className="flex items-center gap-3">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", m.done ? "bg-ok-strong text-white" : "bg-hl-soft text-[#e8a200]")}>
        {m.done ? <Check className="size-5" strokeWidth={3} aria-hidden /> : <Zap className="size-5" fill="currentColor" aria-hidden />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-small font-bold">{m.title}</p>
        <div className="mt-1 flex items-center gap-2">
          <ProgressBar value={m.progress} max={m.target} size="sm" color={m.done ? "var(--ok-strong)" : "var(--hl-strong)"} label={m.title} />
          <span className="shrink-0 text-caption font-semibold text-fg-2 tabular">
            {m.progress}/{m.target}
          </span>
        </div>
      </div>
      {m.done && !m.claimed ? (
        <button
          type="button"
          onClick={(e) => {
            const el = e.currentTarget;
            if (claim(m.key, m.reward)) {
              burstFrom(el, { shape: "coin", colors: ["#ffc43a", "#ffd86b", "#f5a40c", "#ffe9a3"] });
              toast({ title: `+${m.reward} credits`, body: m.title, tone: "ok" });
            }
          }}
          className="flex h-9 shrink-0 items-center gap-1 rounded-full bg-[#1fa8f0] px-3 text-caption font-bold text-white shadow-[0_3px_0_#127fbb] transition-transform active:translate-y-[2px] active:shadow-none"
        >
          <CreditIcon className="size-4" /> Claim
        </button>
      ) : (
        <span className={cn("flex shrink-0 items-center gap-1 text-caption font-bold tabular", m.claimed ? "text-fg-3" : "text-[#1fa8f0] dark:text-[#5cc8ff]")}>
          <CreditIcon className="size-3.5" />
          {m.claimed ? "Claimed" : m.reward}
        </span>
      )}
    </li>
  );
}

export function MissionsCard({ s }: { s: LearnerState }) {
  const list = missions(s).daily;
  return (
    <RailCard title="Daily missions" action={<Link href="/quests" className="text-small font-bold text-ink hover:underline">View all</Link>}>
      <ul className="grid gap-4">
        {list.map((m) => (
          <MissionRow key={m.key} m={m} />
        ))}
      </ul>
    </RailCard>
  );
}

export function StreakCard({ s }: { s: LearnerState }) {
  const streak = liveStreak(s);
  const lit = studiedToday(s);
  const week = lastDays(s, 7);
  return (
    <RailCard title="Streak" action={s.freezes ? <span className="flex items-center gap-1 text-caption font-bold text-info"><Shield className="size-4" aria-hidden />{s.freezes} freeze{s.freezes > 1 ? "s" : ""}</span> : undefined}>
      <div className="flex items-center gap-4">
        <span className={cn("grid size-16 place-items-center rounded-2xl", lit ? "bg-[radial-gradient(circle_at_50%_80%,rgb(255_150_60/0.35),transparent_70%)]" : "bg-muted")}>
          <LiveFlame size={52} lit={lit} />
        </span>
        <div>
          <p className="font-display text-h1 font-[700] leading-none tabular">{streak}</p>
          <p className="text-small font-semibold text-fg-2">{streak === 1 ? "day streak" : "day streak"}</p>
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-7 gap-1.5 text-center">
        {week.map((d) => (
          <li key={d.key} className="grid gap-1">
            <span className={cn("text-caption font-bold", d.today ? "text-fg" : "text-fg-3")}>{d.day.slice(0, 2)}</span>
            <span className={cn("mx-auto grid size-7 place-items-center rounded-full", d.xp > 0 ? "bg-flame text-white" : "bg-muted")}>
              {d.xp > 0 ? <Flame className="size-4" fill="currentColor" aria-hidden /> : null}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-small font-semibold text-fg-2">{lit ? "You've studied today. See you tomorrow!" : streak > 0 ? "Do a lesson today to keep your streak." : "Do a lesson to start a streak."}</p>
    </RailCard>
  );
}

export function GoalRing({ s }: { s: LearnerState }) {
  const goal = dailyXpGoal(s.profile);
  const xp = today(s).xp;
  return (
    <RailCard title="Daily goal">
      <p className="mb-2 flex items-center justify-between text-small font-bold">
        <span className="text-fg-2">Today</span>
        <span className="tabular">
          {Math.min(xp, goal)} / {goal} XP
        </span>
      </p>
      <ProgressBar value={Math.min(xp, goal)} max={goal} size="lg" color={xp >= goal ? "var(--ok-strong)" : "var(--hl-strong)"} label="Daily goal" />
    </RailCard>
  );
}

export function LeagueCard({ s }: { s: LearnerState }) {
  const { board } = useLeague(s);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const t = window.setInterval(tick, 60000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, []);
  if (!now) return null;
  const l = league(s, now, board);
  const top = l.rows.slice(0, 3);
  return (
    <RailCard title="Weekly league" action={<Link href="/leagues" className="text-small font-bold text-ink hover:underline">View</Link>}>
      <p className="text-small font-semibold text-fg-2">
        {l.live ? (
          <>
            You are <span className="font-bold text-fg">#{l.rank}</span> of {l.total} real learners. Ends in {l.endsIn}.
          </>
        ) : (
          <>Sign in to race real learners of your age group. Ends in {l.endsIn}.</>
        )}
      </p>
      <ol className="mt-3 grid gap-2">
        {top.map((r) => (
          <li key={`${r.handle ?? r.name}-${r.rank}`} className={cn("flex items-center gap-3 rounded-md px-2 py-1.5", r.you && "bg-ink-soft")}>
            <span className="w-5 text-center font-display font-[700] text-fg-2 tabular">{r.rank}</span>
            <span className="flex-1 truncate font-semibold">{r.you ? `${r.name} (you)` : r.name}</span>
            <span className="text-small font-bold text-fg-2 tabular">{r.xp} XP</span>
          </li>
        ))}
      </ol>
    </RailCard>
  );
}

/** Chest at the end of a unit: opens for credits once every lesson in it is done. */
export function UnitChest({ unitId, ready, s }: { unitId: string; ready: boolean; s: LearnerState }) {
  const { toast } = useToast();
  const key = `chest:${unitId}`;
  const opened = s.claimed.includes(key);
  return (
    <button
      type="button"
      disabled={!ready || opened}
      onClick={(e) => {
        const el = e.currentTarget;
        if (claim(key, 25)) {
          burstFrom(el, { shape: "coin", count: 60, colors: ["#ffc43a", "#ffd86b", "#f5a40c", "#ffe9a3"] });
          toast({ title: "+25 credits", body: "Unit chest opened", tone: "ok" });
        }
      }}
      className={cn("group relative grid place-items-center rounded-2xl p-2 transition-transform", ready && !opened ? "animate-float hover:scale-105" : "opacity-60 grayscale-[0.6]")}
      aria-label={opened ? "Chest opened" : ready ? "Open the chest for 25 credits" : "Finish the unit to open this chest"}
    >
      <Chest size={88} />
      {ready && !opened ? <span className="absolute -top-3 rounded-full bg-[#1fa8f0] px-2.5 py-0.5 text-caption font-bold text-white shadow-[0_3px_0_#127fbb]">Open</span> : null}
    </button>
  );
}

/** The Wisdawn Score: one number (0–1000) from real learning, with its five parts. */
export function ScoreCard({ s }: { s: LearnerState }) {
  const sc = wisdawnScore(s);
  const pct = sc.total / 1000;
  const R = 42;
  const C = 2 * Math.PI * R;
  return (
    <RailCard title="Wisdawn Score" action={<span className="rounded-full bg-ink-soft px-2.5 py-1 text-caption font-bold text-ink">{sc.band}</span>}>
      <div className="flex items-center gap-4">
        <div className="relative grid size-[104px] shrink-0 place-items-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r={R} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="9" />
            <circle cx="50" cy="50" r={R} fill="none" stroke="url(#score-g)" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${C * pct} ${C}`} />
            <defs>
              <linearGradient id="score-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#2234b8" />
                <stop offset="1" stopColor="#6a8bff" />
              </linearGradient>
            </defs>
          </svg>
          <span className="text-center">
            <span className="block font-display text-[30px] font-[700] leading-none tabular-nums">{sc.total}</span>
            <span className="block text-[11px] font-bold text-fg-3">of 1000</span>
          </span>
        </div>
        <ul className="grid min-w-0 flex-1 gap-1.5" aria-label="Score parts">
          {sc.parts.map((p) => (
            <li key={p.id} className="grid gap-0.5">
              <span className="flex justify-between text-[12px] font-bold"><span>{p.label}</span><span className="tabular-nums text-fg-3">{p.points}/{p.max}</span></span>
              <span className="h-1 overflow-hidden rounded-full bg-subtle"><span className="block h-full rounded-full bg-[linear-gradient(90deg,#2234b8,#6a8bff)]" style={{ width: `${(100 * p.points) / p.max}%` }} /></span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-caption font-semibold text-fg-3">Built from what you actually do: XP, right answers, finished lessons, steady days and new words.</p>
    </RailCard>
  );
}

"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BookA, BookOpenText, Clock, Ear, Lock, Mic, RotateCcw, Star, Target, Trophy, Zap } from "lucide-react";
import { cn } from "@/lib/cn";
import { useLearner } from "@/lib/learner-store";
import { accuracy, course, currentLesson, currentLevelId, dailyXpGoal, lessonStates, levelProgress, liveStreak, sumDays, today } from "@/lib/progress";
import { levelColor, levels } from "@/data/curriculum";
import { stories } from "@/data/library";
import { ProgressBar, SectionTitle, TextLink } from "@/components/ui/primitives";
import { Scene, sceneFor } from "@/components/art/scenes";
import { HeroScene } from "./hero-scene";
import { FestivalCard } from "./festival-card";
import { greetingFor } from "@/data/festivals";
import type { Profile } from "@/lib/learner-store";
import { audienceOf } from "@/lib/audience";
import { GlowIcon, type GlowTone } from "@/components/art/objects";
import { LevelPath } from "@/components/learn/level-path";
import { LeagueCard, MissionsCard, StreakCard } from "./rail";
import { TodayCards } from "./today-cards";
import { AudienceCorner } from "./audience-corner";

/** The greeting speaks to each age in its own way. */
function greeting(p: Profile) {
  const g = greetingFor(new Date());
  const a = audienceOf(p);
  if (a === "child") return `Hi, ${p.name}! Let's learn and play`;
  if (a === "teen") return `Hey ${p.name}, ready to level up?`;
  return `${g}, ${p.name}`;
}

function Stat({ tone, icon, value, label }: { tone: GlowTone; icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div data-tilt="10" className="glass flex items-center gap-3 rounded-xl p-4">
      <GlowIcon tone={tone} size={46}>
        {icon}
      </GlowIcon>
      <div className="min-w-0">
        <p className="whitespace-nowrap font-display text-h2 font-[700] leading-none tabular">{value}</p>
        <p className="mt-1 text-small font-semibold text-fg-2">{label}</p>
      </div>
    </div>
  );
}

export function HomeDashboard() {
  const s = useLearner();
  if (!s || !s.profile) return <div className="h-[70vh] animate-pulse rounded-xl bg-subtle" aria-busy="true" />;

  const p = s.profile;
  const goal = dailyXpGoal(p);
  const xpToday = today(s).xp;
  const streak = liveStreak(s);
  const next = currentLesson(s);
  const states = lessonStates(s);
  const upcoming = next ? course.slice(next.index, next.index + 4) : [];
  const unitLessons = next ? course.filter((l) => l.unit.id === next.unit.id) : [];
  const posInUnit = next ? unitLessons.findIndex((l) => l.id === next.id) + 1 : 0;
  const week = sumDays(s, 7);
  const firstVisit = Object.keys(s.lessons).length === 0;
  const levelId = currentLevelId(s);
  const level = levels.find((l) => l.id === levelId)!;
  const progress = levelProgress(s, levelId);

  const subline = firstVisit
    ? "Your first lesson is ready. It takes about five minutes."
    : xpToday >= goal
      ? "Daily goal reached. Brilliant work!"
      : xpToday > 0
        ? `${goal - xpToday} XP to go for today's goal.`
        : streak > 0
          ? `Keep your ${streak}-day streak going with a lesson today.`
          : "Pick up where you left off.";

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-8">
        <FestivalCard name={p.name} birthDate={p.birthDate} />
        {/* Hero */}
        <section aria-labelledby="hello" className="glass relative overflow-hidden rounded-xl">
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <HeroScene />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(14_12_52/0.92)_0%,rgb(14_12_52/0.7)_40%,rgb(14_12_52/0.05)_75%,transparent_90%)] light:bg-[linear-gradient(90deg,rgb(255_255_255/0.95)_0%,rgb(255_255_255/0.72)_42%,rgb(255_255_255/0.05)_78%,transparent_90%)]" aria-hidden />
          <div className="relative p-5 sm:p-8">
            <h1 id="hello" className="font-display text-h1 font-[700] sm:text-display">
              {greeting(p)}
            </h1>
            <p className="mt-1 text-lead font-semibold text-fg-2">{subline}</p>

            <div className="mt-6 grid max-w-xl grid-cols-2 gap-3">
              <div className="glass flex items-center gap-3 rounded-xl p-3.5">
                <GlowIcon tone="orange" size={46}>
                  <Zap className="size-full" fill="currentColor" aria-hidden />
                </GlowIcon>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-h2 font-[700] leading-none tabular">
                    {Math.min(xpToday, goal)}
                    <span className="text-body text-fg-2">/{goal} XP</span>
                  </p>
                  <ProgressBar value={Math.min(xpToday, goal)} max={goal} size="sm" className="mt-2" color={xpToday >= goal ? "var(--ok-strong)" : "var(--hl-strong)"} label="Daily goal" />
                </div>
              </div>
              <Link href="/learn/levels" className="glass rounded-xl p-3.5 transition-colors hover:border-line-strong">
                <p className="text-caption font-bold text-fg-2">Your level</p>
                <p className="font-display text-h2 font-[700] leading-tight" style={{ color: levelColor[levelId] }}>
                  {level.code} <span className="text-body font-semibold text-fg-2">{level.name}</span>
                </p>
                <ProgressBar value={progress} size="sm" color={levelColor[levelId]} className="mt-1.5" label="Level progress" />
              </Link>
            </div>

            {next ? (
              <div className="mt-6 flex flex-col gap-4 rounded-xl bg-brand p-4 glow sm:flex-row sm:items-center sm:p-5">
                <GlowIcon tone="gold" size={54} className="animate-float">
                  <Star className="size-full" fill="currentColor" aria-hidden />
                </GlowIcon>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-h3 font-[700] text-white">{audienceOf(p) === "child" ? (firstVisit ? "Start your first adventure" : "Next adventure") : audienceOf(p) === "teen" ? (firstVisit ? "Start your first lesson" : "Keep the run going") : firstVisit ? "Start your first lesson" : "Continue learning"}</p>
                  <p className="truncate text-small font-semibold text-white/85">
                    {next.title}, Unit {next.unit.number} lesson {posInUnit} of {unitLessons.length}
                  </p>
                </div>
                <Link
                  href={`/lesson/${next.id}`}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 font-display text-body font-[700] text-[#4b2fe0] shadow-[0_4px_0_rgb(0_0_0/0.2)] transition-transform active:translate-y-[3px] active:shadow-none"
                >
                  {firstVisit ? "Start" : "Continue"} <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            ) : (
              <div className="mt-6 flex items-center gap-4 rounded-xl bg-ok-soft p-5">
                <Trophy className="size-8 text-ok" aria-hidden />
                <p className="font-bold">You have finished every lesson available so far. New levels are on the way; practise to keep everything fresh.</p>
              </div>
            )}
          </div>
        </section>

        <AudienceCorner s={s} />

        {/* Numbers */}
        <section aria-label="Your numbers" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat tone="gold" icon={<Zap className="size-full" fill="currentColor" aria-hidden />} value={s.xp.toLocaleString("en-GB")} label="Total XP" />
          <Stat tone="green" icon={<Target className="size-full" aria-hidden />} value={firstVisit ? "–" : `${accuracy(s)}%`} label="Accuracy" />
          <Stat tone="indigo" icon={<BookA className="size-full" aria-hidden />} value={s.words.length} label="Words learned" />
          <Stat tone="cyan" icon={<Clock className="size-full" aria-hidden />} value={`${week.minutes} min`} label="This week" />
        </section>

        <TodayCards s={s} />

        {/* Up next */}
        {upcoming.length ? (
          <section aria-labelledby="next-h">
            <SectionTitle id="next-h" action={<TextLink href="/learn">See the path</TextLink>}>
              Up next
            </SectionTitle>
            <ol className="glass divide-y divide-line overflow-hidden rounded-xl">
              {upcoming.map((l, i) => {
                const st = states.get(l.id);
                const locked = st === "locked";
                return (
                  <li key={l.id}>
                    <Link href={`/lesson/${l.id}`} className={cn("flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-subtle", locked && "text-fg-3")}>
                      <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", i === 0 ? "bg-brand text-white glow" : "bg-muted text-fg-3")}>
                        {locked ? <Lock className="size-4" aria-hidden /> : l.kind === "exam" ? <Trophy className="size-5" aria-hidden /> : l.kind === "story" ? <BookOpenText className="size-5" aria-hidden /> : <Star className="size-5" fill="currentColor" aria-hidden />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate font-bold", locked && "font-semibold")}>{l.title}</span>
                        <span className="block text-small text-fg-2">Unit {l.unit.number}: {l.unit.title}</span>
                      </span>
                      <span className="shrink-0 text-small font-bold text-fg-3 tabular">+{l.xp} XP</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ) : null}

        {/* Mistakes */}
        {s.mistakes.length ? (
          <section aria-labelledby="review-h" className="flex flex-col gap-4 rounded-xl border border-[rgb(255_200_60/0.35)] bg-[linear-gradient(120deg,rgb(255_190_60/0.18),rgb(255_120_60/0.08))] p-5 sm:flex-row sm:items-center">
            <GlowIcon tone="gold" size={48}>
              <RotateCcw className="size-full" aria-hidden />
            </GlowIcon>
            <div className="flex-1">
              <h2 id="review-h" className="font-display text-h3 font-[600]">
                {s.mistakes.length} {s.mistakes.length === 1 ? "mistake" : "mistakes"} to review
              </h2>
              <p className="text-small font-semibold text-fg-2">Go over them once and they will stick.</p>
            </div>
            <Link href="/mistakes" className="inline-flex h-11 items-center justify-center rounded-xl bg-brand px-5 font-bold text-white glow">
              Review now
            </Link>
          </section>
        ) : null}

        {/* Explore */}
        <section aria-labelledby="rec-h">
          <SectionTitle id="rec-h">More ways to practise</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-3">
            <Link href={`/stories/${stories[0].id}`} data-tilt="7" className="glass group overflow-hidden rounded-xl">
              <div className="h-28 overflow-hidden">
                <Scene kind={sceneFor(stories[0].id)} className="transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-4">
                <p className="font-bold">{stories[0].title}</p>
                <p className="text-small text-fg-2">Story, {stories[0].minutes} min</p>
              </div>
            </Link>
            <Link href="/practice-session/listening" data-tilt="7" className="glass flex flex-col gap-3 rounded-xl p-4 transition-colors hover:border-line-strong">
              <GlowIcon tone="indigo" size={46}>
                <Ear className="size-full" aria-hidden />
              </GlowIcon>
              <span>
                <span className="block font-bold">Listening lab</span>
                <span className="block text-small text-fg-2">Train your ear with short sounds</span>
              </span>
            </Link>
            <Link href="/speak" data-tilt="7" className="glass flex flex-col gap-3 rounded-xl p-4 transition-colors hover:border-line-strong">
              <GlowIcon tone="red" size={46}>
                <Mic className="size-full" aria-hidden />
              </GlowIcon>
              <span>
                <span className="block font-bold">Speaking</span>
                <span className="block text-small text-fg-2">Say words and get instant feedback</span>
              </span>
            </Link>
          </div>
        </section>
      </div>

      <aside className="flex h-fit flex-col gap-5 xl:sticky xl:top-24">
        <StreakCard s={s} />
        <MissionsCard s={s} />
        <LeagueCard s={s} />
        <section className="glass rounded-xl p-5">
          <h2 className="mb-4 font-display text-h3 font-[600]">Your path</h2>
          <LevelPath compact />
        </section>
      </aside>
    </div>
  );
}


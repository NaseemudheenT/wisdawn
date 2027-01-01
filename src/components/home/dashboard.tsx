"use client";

import { WisdawnScoreCard } from "./score-card";
import { EventCard } from "@/components/learn/event-card";
import { shortCourseForId } from "@/data/short-courses";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/cn";
import { learnHref, useActiveCourse } from "@/lib/active-course";
import { subjectById, subjectLessonKey } from "@/data/subjects";
import { useScene } from "@/lib/scene-pref";
import { courseCurrent } from "@/lib/course-progress";
import type { LearnerState } from "@/lib/learner-store";
import { ArrowRight, BookA, Clock, Ear, Mic, RotateCcw, Star, Target, Trophy, Zap } from "lucide-react";
import { useLearner } from "@/lib/learner-store";
import { accuracy, course, currentLesson, currentLevelId, dailyXpGoal, levelProgress, liveStreak, sumDays, today } from "@/lib/progress";
import { levelColor, levels } from "@/data/curriculum";
import { stories } from "@/data/library";
import { ProgressBar, SectionTitle } from "@/components/ui/primitives";
import { Scene, sceneFor } from "@/components/art/scenes";
import { HeroScene } from "./hero-scene";
import { FestivalCard } from "./festival-card";
import { greetingFor } from "@/data/festivals";
import type { Profile } from "@/lib/learner-store";
import { audienceOf } from "@/lib/audience";
import { GlowIcon, type GlowTone } from "@/components/art/objects";
import { LevelPath } from "@/components/learn/level-path";
import { LeagueCard, MissionsCard, ScoreCard, StreakCard } from "./rail";
import { TodayCards } from "./today-cards";
import { AudienceCorner } from "./audience-corner";
import { LearningPlan, SubjectPlan } from "./learning-plan";
import { SkillsPanel } from "./skills-panel";
import { useT } from "@/lib/i18n";
import { CourseIcon } from "@/components/ui/glyph";
import { WorldTiles } from "./world-tiles";
import { ActionCards, GoalStrip, LearningDashboard, QuickTools, TeamRail, TodaysPlan, WisWatchCard } from "./future-cards";

/** The greeting speaks to each age in its own way. */
function greeting(p: Profile) {
  const g = greetingFor(new Date());
  const a = audienceOf(p);
  // The first name only, so a long full name never fills the screen.
  const name = p.name.trim().split(/\s+/)[0] || p.name;
  if (a === "child") return `Hi, ${name}! Let's learn and play`;
  if (a === "teen") return `Hey ${name}, ready to level up?`;
  return `${g}, ${name}`;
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

/** The next lesson in a non-English main course, for the Continue card. */
function otherCourseNext(id: string, s: LearnerState): { href: string; sub: string; done: number; total?: number } | null {
  if (id === "chess") return { href: "/chess", sub: "Lessons, puzzles and games at the royal court", done: 1 };
  const sub = subjectById(id);
  if (sub) {
    const all = sub.units.flatMap((u) => u.lessons.map((l) => ({ l, u })));
    const isDone = (lid: string) => s.claimed.includes(`act:${subjectLessonKey(lid)}`);
    const done = all.filter((x) => isDone(x.l.id)).length;
    const nx = all.find((x) => !isDone(x.l.id));
    if (!nx) return { href: `/subjects/${id}`, sub: `Course complete: ${all.length} lessons and a project`, done, total: all.length };
    return { href: `/subjects/${id}/${nx.l.id}`, sub: `${nx.l.title}, ${nx.u.title} · ${done}/${all.length} done`, done, total: all.length };
  }
  const c = shortCourseForId(id);
  if (!c) return null;
  const done = c.list.filter((l) => s.lessons[l.id]).length;
  const l = courseCurrent(c, s);
  if (!l) return { href: c.home, sub: `Course complete: ${c.list.length} lessons`, done, total: c.list.length };
  return { href: `/lesson/${c.key}/${l.id}`, sub: `${l.title}, Unit ${l.unit}: ${l.unitTitle} · ${done}/${c.list.length} done`, done, total: c.list.length };
}

const TABS = [
  { id: "today", label: "home.today" },
  { id: "progress", label: "home.progress" },
  { id: "explore", label: "home.explore" },
] as const;
type TabId = (typeof TABS)[number]["id"];

/** Home shows one thing at a time: today's plan, your progress, or more to explore. */
function HomeTabs(panels: Record<TabId, ReactNode>) {
  const [tab, setTab] = useState<TabId>("today");
  const t = useT();
  return (
    <section aria-label="Your learning">
      <div role="tablist" aria-label="Home sections" className="glass no-card-in relative mb-5 grid w-full max-w-md grid-cols-3 rounded-full p-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`home-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`home-panel-${item.id}`}
            onClick={() => setTab(item.id)}
            className={cn("relative h-10 rounded-full text-small font-bold transition-colors", tab === item.id ? "text-white" : "text-fg-2 hover:text-fg")}
          >
            {tab === item.id ? <motion.span layoutId="home-tab" className="absolute inset-0 rounded-full bg-brand shadow-[0_8px_20px_-10px_rgb(53_82_240/0.9)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} /> : null}
            <span className="relative">{t(item.label)}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          role="tabpanel"
          id={`home-panel-${tab}`}
          aria-labelledby={`home-tab-${tab}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          {panels[tab]}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

export function HomeDashboard() {
  const active = useActiveCourse();
  const sceneChoice = useScene(active.id);
  const s = useLearner();
  if (!s || !s.profile) return <div className="h-[70vh] animate-pulse rounded-xl bg-subtle" aria-busy="true" />;

  const p = s.profile;
  const goal = dailyXpGoal(p);
  const xpToday = today(s).xp;
  const streak = liveStreak(s);
  const next = currentLesson(s);
  const unitLessons = next ? course.filter((l) => l.unit.id === next.unit.id) : [];
  const posInUnit = next ? unitLessons.findIndex((l) => l.id === next.id) + 1 : 0;
  const week = sumDays(s, 7);
  const firstVisit = Object.keys(s.lessons).length === 0;
  const levelId = currentLevelId(s);
  const level = levels.find((l) => l.id === levelId)!;
  const progress = levelProgress(s, levelId);
  const main = active;
  const heroPlace = sceneChoice === "auto" ? active.scene : sceneChoice;
  const other = main && main.id !== "english" ? otherCourseNext(main.id, s) : null;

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
        <FestivalCard name={p.name} birthDate={p.birthDate} country={p.country} />
        {/* Hero */}
        <section aria-labelledby="hello" className="glass relative overflow-hidden rounded-xl">
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            {active.world || active.env ? null : <HeroScene place={heroPlace} />}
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
              {other ? (
                <Link href={learnHref(main)} className="glass rounded-xl p-3.5 transition-colors hover:border-line-strong">
                  <p className="text-caption font-bold text-fg-2">Your {main.name} course</p>
                  <p className="font-display text-h2 font-[700] leading-tight">
                    <CourseIcon id={main.id} size={18} className="mr-1" /> <span className="text-body font-semibold text-fg-2">{other.total ? `${other.done} of ${other.total} lessons` : main.note}</span>
                  </p>
                  <ProgressBar value={other.total ? (other.done / other.total) * 100 : 0} size="sm" className="mt-1.5" label={`${main.name} progress`} />
                </Link>
              ) : (
                <Link href="/learn/levels" className="glass rounded-xl p-3.5 transition-colors hover:border-line-strong">
                  <p className="text-caption font-bold text-fg-2">Your level</p>
                  <p className="font-display text-h2 font-[700] leading-tight" style={{ color: levelColor[levelId] }}>
                    {level.code} <span className="text-body font-semibold text-fg-2">{level.name}</span>
                  </p>
                  <ProgressBar value={progress} size="sm" color={levelColor[levelId]} className="mt-1.5" label="Level progress" />
                </Link>
              )}
            </div>

            {other ? (
              <div className="mt-6 flex flex-col gap-4 rounded-xl bg-brand p-4 glow sm:flex-row sm:items-center sm:p-5">
                <span className="grid size-[54px] shrink-0 place-items-center rounded-2xl bg-white/15 text-[30px]" aria-hidden>
                  <CourseIcon id={main.id} size={22} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-h3 font-[700] text-white">{other.done ? `Continue ${main.name}` : `Start ${main.name}`}</p>
                  <p className="truncate text-small font-semibold text-white/85">{other.sub}</p>
                </div>
                <Link
                  href={other.href}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 font-display text-body font-[700] text-[#4b2fe0] shadow-[0_4px_0_rgb(0_0_0/0.2)] transition-transform active:translate-y-[3px] active:shadow-none"
                >
                  {other.done ? "Continue" : "Start"} <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            ) : next ? (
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


        {/* Picture cards, progress, today's plan, worlds, WisWatch and goals, laid out as in the owner's sample. */}
        <ActionCards
          continueHref={other ? other.href : next ? `/lesson/${next.id}` : learnHref(main)}
          continueTitle={firstVisit ? "Start your first lesson" : "Continue learning"}
          continueLine={other ? main.name : next ? `${main.name} · Unit ${next.unit.number}, lesson ${posInUnit}` : main.name}
        />
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <LearningDashboard s={s} />
          <TodaysPlan s={s} courseId={active.id} />
        </div>
        <WorldTiles />
        <WisWatchCard />
        <GoalStrip s={s} levelName={`${level.code} ${level.name}`} />

        <HomeTabs
          today={
            <div className="grid gap-6">
              {subjectById(active.id) ? <SubjectPlan key={active.id} s={s} courseId={active.id} /> : <LearningPlan key={active.id} s={s} courseId={active.id} />}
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

              <TodayCards s={s} />
            </div>
          }
          progress={
            <div className="grid gap-6">
              <WisdawnScoreCard />
              <SkillsPanel />
              {/* Numbers */}
              <section aria-label="Your numbers" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Stat tone="gold" icon={<Zap className="size-full" fill="currentColor" aria-hidden />} value={s.xp.toLocaleString("en-GB")} label="Total XP" />
                <Stat tone="green" icon={<Target className="size-full" aria-hidden />} value={firstVisit ? "–" : `${accuracy(s)}%`} label="Accuracy" />
                <Stat tone="indigo" icon={<BookA className="size-full" aria-hidden />} value={s.words.length} label="Words learned" />
                <Stat tone="cyan" icon={<Clock className="size-full" aria-hidden />} value={`${week.minutes} min`} label="This week" />
              </section>

              <div className="grid gap-5 lg:grid-cols-2">
                <LeagueCard s={s} />
                <section className="glass rounded-xl p-5">
                  <h2 className="mb-4 font-display text-h3 font-[600]">Your path</h2>
                  <LevelPath compact />
                </section>
              </div>
            </div>
          }
          explore={
            <div className="grid gap-6">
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
              <AudienceCorner s={s} />
            </div>
          }
        />
      </div>

      <aside className="flex h-fit flex-col gap-5">
        <TeamRail />
        <QuickTools />
        <ScoreCard s={s} />
        <StreakCard s={s} />
        <EventCard compact />
        <MissionsCard s={s} />
      </aside>
    </div>
  );
}


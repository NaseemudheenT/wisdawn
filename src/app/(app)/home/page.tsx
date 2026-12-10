import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BookA, BookOpen, Check, Clock, Ear, Flame, Highlighter, ListChecks, Mic, RotateCcw, Target } from "lucide-react";
import { learner } from "@/data/learner";
import { currentUnit, DEMO_LESSON_ID, levels } from "@/data/curriculum";
import { dailyMissions } from "@/data/gamification";
import { stories } from "@/data/library";
import { ButtonLink } from "@/components/ui/button";
import { ProgressBar, SectionTitle, TextLink } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";
import { CityNight, Scene, sceneFor } from "@/components/art/scenes";
import { GlowIcon, type GlowTone } from "@/components/art/objects";
import { LevelPath } from "@/components/learn/level-path";
import { Greeting } from "@/components/home/greeting";

export const metadata: Metadata = { title: "Home" };

const plan = [
  { label: "New lesson: short vowels a and e", done: false, href: `/lesson/${DEMO_LESSON_ID}`, minutes: 8 },
  { label: "Small test: letter sounds so far", done: false, href: "/challenges", minutes: 3 },
  { label: "Listening: hear the first sound", done: true, href: "/practice/listening", minutes: 4 },
  { label: "Review 12 words that are due", done: false, href: "/review", minutes: 3 },
  { label: "Daily mission: fix 5 earlier mistakes", done: false, href: "/mistakes", minutes: 4 },
];

const missionStyle: { tone: GlowTone; icon: ReactNode }[] = [
  { tone: "blue", icon: <BookOpen className="size-full" aria-hidden /> },
  { tone: "violet", icon: <BookA className="size-full" aria-hidden /> },
  { tone: "pink", icon: <Ear className="size-full" aria-hidden /> },
  { tone: "gold", icon: <ListChecks className="size-full" aria-hidden /> },
];

export default function HomePage() {
  const level = levels[0];
  const lessons = currentUnit.chapters.flatMap((c) => c.lessons);
  const lessonIndex = lessons.findIndex((l) => l.status === "current") + 1;

  return (
    <ScreenState
      skeleton="dashboard"
      empty={{
        title: "Your course starts here",
        body: "Begin where every English speaker began: the alphabet. Your first lesson takes about four minutes.",
        action: { label: "Start lesson 1", href: `/lesson/${DEMO_LESSON_ID}` },
      }}
    >
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-8">
          {/* Hero */}
          <section aria-labelledby="hello" className="glass relative overflow-hidden rounded-xl">
            <div className="pointer-events-none absolute inset-x-0 bottom-0 sm:left-[30%]" aria-hidden>
              <CityNight height={360} />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(14_12_52/0.94)_0%,rgb(14_12_52/0.7)_40%,rgb(14_12_52/0.1)_70%,transparent_85%)] light:bg-[linear-gradient(90deg,rgb(255_255_255/0.95)_0%,rgb(255_255_255/0.6)_50%,transparent_85%)]" aria-hidden />
            <div className="relative p-5 sm:p-8">
              <h1 id="hello" className="font-display text-h1 font-[700] sm:text-display">
                <Greeting />
              </h1>
              <p className="mt-1 text-lead text-fg-2">Your English journey is off to a great start.</p>

              <div className="mt-6 grid max-w-xl grid-cols-2 gap-3">
                <div className="glass flex items-center gap-3 rounded-lg p-3.5">
                  <GlowIcon tone="orange" size={44}>
                    <Flame className="size-full" fill="currentColor" aria-hidden />
                  </GlowIcon>
                  <div>
                    <p className="font-display text-h2 font-[700] leading-none tabular">{learner.streak} days</p>
                    <p className="text-small text-fg-2">Streak</p>
                  </div>
                </div>
                <Link href="/learn/levels" className="glass rounded-lg p-3.5 transition-colors hover:border-line-strong">
                  <p className="text-caption font-semibold text-fg-2">Current level</p>
                  <p className="font-display text-h2 font-[800] leading-tight" style={{ color: "var(--lv-pre)" }}>
                    Pre-A1
                  </p>
                  <p className="text-small text-fg-2">{level.name}</p>
                  <ProgressBar value={level.progress} size="sm" color="var(--lv-pre)" className="mt-2" label="Level progress" />
                </Link>
              </div>

              <div className="mt-6 flex flex-col gap-4 rounded-lg bg-brand p-4 glow sm:flex-row sm:items-center sm:p-5">
                <GlowIcon tone="gold" size={52} className="animate-float">
                  <BookOpen className="size-full" aria-hidden />
                </GlowIcon>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-h3 font-[700] text-white">Continue learning</p>
                  <p className="truncate text-small text-white/85">
                    Unit {currentUnit.number}: {currentUnit.title}, lesson {lessonIndex} of {lessons.length}
                  </p>
                </div>
                <Link
                  href={`/lesson/${DEMO_LESSON_ID}`}
                  className="bg-cyan inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 font-bold shadow-[0_8px_24px_-8px_rgb(54_198_255/0.8)] transition-[filter] hover:brightness-110"
                >
                  Resume <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>
          </section>

          {/* Stats */}
          <section aria-label="Your numbers" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { tone: "gold" as GlowTone, icon: <Highlighter className="size-full" aria-hidden />, value: learner.totalXp.toLocaleString("en-GB"), label: "XP" },
              { tone: "green" as GlowTone, icon: <Target className="size-full" aria-hidden />, value: `${learner.accuracy}%`, label: "Accuracy" },
              { tone: "orange" as GlowTone, icon: <BookA className="size-full" aria-hidden />, value: learner.wordsLearned, label: "Words" },
              { tone: "cyan" as GlowTone, icon: <Clock className="size-full" aria-hidden />, value: "96 min", label: "This week" },
            ].map((s) => (
              <div key={s.label} data-tilt="10" className="glass flex items-center gap-3 rounded-lg p-4">
                <GlowIcon tone={s.tone} size={44}>
                  {s.icon}
                </GlowIcon>
                <div>
                  <p className="whitespace-nowrap font-display text-h3 font-[700] leading-none tabular 2xl:text-h2">{s.value}</p>
                  <p className="mt-1 text-small text-fg-2">{s.label}</p>
                </div>
              </div>
            ))}
          </section>

          {/* Missions */}
          <section aria-labelledby="missions-h">
            <SectionTitle id="missions-h" action={<TextLink href="/quests">View all</TextLink>}>
              Today&apos;s missions
            </SectionTitle>
            <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {dailyMissions.slice(0, 3).map((m, i) => (
                <li key={m.id}>
                  <Link href="/quests" data-tilt="8" className="glass flex h-full items-center gap-3 rounded-lg p-4 transition-colors hover:border-line-strong">
                    <GlowIcon tone={missionStyle[i].tone} size={44}>
                      {missionStyle[i].icon}
                    </GlowIcon>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 block font-semibold leading-snug">{m.title}</span>
                      <span className="mt-1 flex items-center gap-2">
                        <ProgressBar value={m.progress} max={m.target} size="sm" tone={m.progress >= m.target ? "ok" : "hl"} label={m.title} />
                        <span className="shrink-0 text-caption text-fg-2 tabular">
                          {m.progress}/{m.target}
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Plan */}
          <section aria-labelledby="plan-h">
            <SectionTitle id="plan-h" action={<span className="text-small text-fg-3">About 22 minutes</span>}>
              Your plan for today
            </SectionTitle>
            <ol className="glass divide-y divide-line overflow-hidden rounded-lg">
              {plan.map((step, i) => (
                <li key={step.label}>
                  <Link href={step.href} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-subtle">
                    <span
                      className={
                        step.done
                          ? "grid size-8 shrink-0 place-items-center rounded-full bg-ok-strong text-[#04231a]"
                          : "grid size-8 shrink-0 place-items-center rounded-full border border-line-strong font-display text-small font-[700] text-fg-2"
                      }
                    >
                      {step.done ? <Check className="size-4" strokeWidth={3} aria-label="Done" /> : i + 1}
                    </span>
                    <span className={step.done ? "flex-1 text-fg-3 line-through" : "flex-1 font-semibold"}>{step.label}</span>
                    <span className="text-small text-fg-3 tabular">{step.minutes} min</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          {/* Review */}
          <section aria-labelledby="review-h" className="flex flex-col gap-4 rounded-lg border border-[rgb(255_200_60/0.35)] bg-[linear-gradient(120deg,rgb(255_190_60/0.18),rgb(255_120_60/0.08))] p-5 sm:flex-row sm:items-center">
            <GlowIcon tone="gold" size={48}>
              <RotateCcw className="size-full" aria-hidden />
            </GlowIcon>
            <div className="flex-1">
              <h2 id="review-h" className="font-display text-h3 font-[700]">
                12 words are ready to review
              </h2>
              <p className="text-small text-fg-2">Reviewing just before you forget is what makes words stay. About three minutes.</p>
            </div>
            <ButtonLink href="/review">Review now</ButtonLink>
          </section>

          {/* Recommended */}
          <section aria-labelledby="rec-h">
            <SectionTitle id="rec-h" action={<TextLink href="/stories">All stories</TextLink>}>
              Recommended for you
            </SectionTitle>
            <div className="grid gap-3 sm:grid-cols-3">
              <Link href="/stories/bens-first-day" data-tilt="7" className="glass group overflow-hidden rounded-lg">
                <div className="h-28 overflow-hidden">
                  <Scene kind={sceneFor("bens-first-day")} className="transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-4">
                  <p className="font-semibold">{stories[0].title}</p>
                  <p className="text-caption text-fg-3">Story, {stories[0].minutes} min, A1</p>
                </div>
              </Link>
              <Link href="/practice/listening" data-tilt="7" className="glass flex flex-col gap-3 rounded-lg p-4 transition-colors hover:border-line-strong">
                <GlowIcon tone="pink" size={44}>
                  <Ear className="size-full" aria-hidden />
                </GlowIcon>
                <span>
                  <span className="block font-semibold">Hear the difference</span>
                  <span className="block text-small text-fg-2">bat, bet, bit: short vowel pairs</span>
                </span>
                <span className="mt-auto text-caption text-fg-3">Listening, 4 min</span>
              </Link>
              <Link href="/speak/conversation/introduce-yourself" data-tilt="7" className="glass flex flex-col gap-3 rounded-lg p-4 transition-colors hover:border-line-strong">
                <GlowIcon tone="red" size={44}>
                  <Mic className="size-full" aria-hidden />
                </GlowIcon>
                <span>
                  <span className="block font-semibold">Introduce yourself</span>
                  <span className="block text-small text-fg-2">Say your name and where you&apos;re from</span>
                </span>
                <span className="mt-auto text-caption text-fg-3">Speaking, 5 min</span>
              </Link>
            </div>
          </section>
        </div>

        {/* Learning path panel */}
        <aside aria-labelledby="path-h" className="glass h-fit rounded-xl p-5 xl:sticky xl:top-24">
          <h2 id="path-h" className="font-display text-h3 font-[700]">
            Your learning path
          </h2>
          <p className="mb-5 text-small text-fg-2">From Pre-A1 to C2, step by step</p>
          <LevelPath compact />
        </aside>
      </div>
    </ScreenState>
  );
}

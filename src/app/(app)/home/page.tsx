import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpenText,
  Check,
  Ear,
  Flame,
  Highlighter,
  Mic,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { learner, skillScores } from "@/data/learner";
import { currentUnit, DEMO_LESSON_ID, levels, skillMeta } from "@/data/curriculum";
import { dailyMissions } from "@/data/gamification";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Card, LevelBadge, Mark, ProgressBar, ProgressRing, SectionTitle, TextLink } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";
import type { Skill } from "@/data/types";

export const metadata: Metadata = { title: "Home" };

const plan = [
  { label: "New lesson: Short vowels a and e", done: false, href: `/lesson/${DEMO_LESSON_ID}`, minutes: 8 },
  { label: "Small test: letter sounds so far", done: false, href: "/challenges", minutes: 3 },
  { label: "Listening: hear the first sound", done: true, href: "/practice/listening", minutes: 4 },
  { label: "Review 12 words that are due", done: false, href: "/review", minutes: 3 },
  { label: "Daily quest: correct 5 earlier mistakes", done: false, href: "/mistakes", minutes: 4 },
];

export default function HomePage() {
  const level = levels[0];
  const lessonsInUnit = currentUnit.chapters.flatMap((c) => c.lessons);
  const lessonIndex = lessonsInUnit.findIndex((l) => l.status === "current") + 1;
  const goalPct = Math.round((learner.xpToday / learner.dailyGoalXp) * 100);

  return (
    <ScreenState
      skeleton="dashboard"
      empty={{
        title: "Your course starts here",
        body: "Pick up where every English speaker started: the alphabet. Your first lesson takes about four minutes.",
        action: { label: "Start lesson 1", href: `/lesson/${DEMO_LESSON_ID}` },
      }}
    >
      <div className="flex flex-col gap-8">
        <header>
          <p className="text-fg-2">Welcome back, {learner.firstName}</p>
          <h1 className="font-display text-h1 font-[700] sm:text-display">Pick up where you left off</h1>
        </header>

        {/* Continue learning: the one bold moment on this screen */}
        <section aria-labelledby="continue-title" className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-end sm:p-8">
            <div className="min-w-0">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <LevelBadge level="pre-a1" />
                <span className="text-small font-semibold text-fg-2">
                  Unit {currentUnit.number}, lesson {lessonIndex} of {lessonsInUnit.length}
                </span>
              </div>
              <p
                className="font-display text-[clamp(3.25rem,11vw,6rem)] font-[800] leading-[0.95] tracking-[-0.04em]"
                aria-hidden
              >
                c<Mark>a</Mark>t <span className="text-fg-3">/</span> b<Mark>e</Mark>d
              </p>
              <h2 id="continue-title" className="mt-4 font-display text-h2 font-[700]">
                Short vowels: a and e
              </h2>
              <p className="mt-1 max-w-[52ch] text-fg-2">
                Hear, say and spell the quick vowel sounds in cat and bed. Eight minutes, nine questions.
              </p>
            </div>
            <ButtonLink href={`/lesson/${DEMO_LESSON_ID}`} size="lg" className="sm:mb-1">
              Continue lesson
            </ButtonLink>
          </div>
          <div className="flex items-center gap-4 border-t border-line bg-subtle/60 px-6 py-3 sm:px-8">
            <span className="shrink-0 text-small font-semibold text-fg-2">{currentUnit.title}</span>
            <ProgressBar value={currentUnit.progress} label={`${currentUnit.title} progress`} size="sm" />
            <span className="shrink-0 text-small font-bold tabular">{currentUnit.progress}%</span>
          </div>
        </section>

        {/* Today strip: visible where the right rail is hidden */}
        <section aria-label="Today" className="grid grid-cols-3 gap-3 xl:hidden">
          <Link href="/quests" className="flex flex-col items-center gap-2 rounded-lg border border-line bg-surface p-4 text-center">
            <ProgressRing value={learner.xpToday} max={learner.dailyGoalXp} size={52} stroke={6} label="Daily goal" color="var(--hl-strong)">
              <Highlighter className="size-5" aria-hidden />
            </ProgressRing>
            <span className="text-small font-bold tabular">{goalPct}% goal</span>
          </Link>
          <Link href="/profile/stats" className="flex flex-col items-center gap-2 rounded-lg border border-line bg-surface p-4 text-center">
            <span className="grid size-[52px] place-items-center rounded-full bg-flame-soft text-flame">
              <Flame className="size-6" fill="currentColor" aria-hidden />
            </span>
            <span className="text-small font-bold tabular">{learner.streak}-day streak</span>
          </Link>
          <Link href="/quests" className="flex flex-col items-center gap-2 rounded-lg border border-line bg-surface p-4 text-center">
            <span className="grid size-[52px] place-items-center rounded-full bg-ink-soft font-display text-h3 font-[750] text-ink-soft-fg tabular">
              {dailyMissions.filter((m) => m.progress >= m.target).length}/{dailyMissions.length}
            </span>
            <span className="text-small font-bold">Quests done</span>
          </Link>
        </section>

        {/* Today's plan: the daily learning cycle */}
        <section aria-labelledby="plan-title">
          <SectionTitle id="plan-title" action={<span className="text-small text-fg-3">About 22 minutes</span>}>
            Today&apos;s plan
          </SectionTitle>
          <Card as="div" className="divide-y divide-line">
            <ol>
              {plan.map((step, i) => (
                <li key={step.label}>
                  <Link href={step.href} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-subtle/70">
                    <span
                      className={
                        step.done
                          ? "grid size-8 shrink-0 place-items-center rounded-full bg-ok-strong text-white dark:text-canvas"
                          : "grid size-8 shrink-0 place-items-center rounded-full border-2 border-line-strong font-display text-small font-[750] text-fg-2"
                      }
                    >
                      {step.done ? <Check className="size-4" strokeWidth={3} aria-label="Done" /> : i + 1}
                    </span>
                    <span className={step.done ? "flex-1 text-fg-3 line-through decoration-fg-3/50" : "flex-1 font-semibold"}>
                      {step.label}
                    </span>
                    <span className="text-small text-fg-3 tabular">{step.minutes} min</span>
                  </Link>
                </li>
              ))}
            </ol>
          </Card>
        </section>

        {/* Revision reminder */}
        <section
          aria-labelledby="review-title"
          className="flex flex-col gap-4 rounded-lg bg-hl-soft p-5 sm:flex-row sm:items-center sm:p-6"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-md bg-hl text-on-hl">
            <RotateCcw className="size-6" aria-hidden />
          </span>
          <div className="flex-1">
            <h2 id="review-title" className="font-display text-h3 font-[700]">
              12 words are ready to review
            </h2>
            <p className="text-small text-fg-2">
              Reviewing just before you forget is what makes words stay. It takes about three minutes.
            </p>
          </div>
          <ButtonLink href="/review" variant="primary">
            Review now
          </ButtonLink>
        </section>

        {/* Level and skills overview */}
        <section aria-labelledby="level-title">
          <SectionTitle id="level-title" action={<TextLink href="/profile/stats">Full report</TextLink>}>
            Your level
          </SectionTitle>
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <LevelBadge level="pre-a1" />
                <span className="font-display text-h3 font-[700]">{level.name}</span>
              </div>
              <Badge tone="ink">{level.progress}% of the level</Badge>
            </div>
            <ProgressBar className="mt-4" value={level.progress} label="Level progress" color="var(--lv-pre)" />
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
              {(Object.keys(skillScores) as Skill[]).map((skill) => (
                <div key={skill}>
                  <dt className="mb-1.5 flex items-center justify-between text-small">
                    <span className="font-semibold">{skillMeta[skill].label}</span>
                    <span className="text-fg-3 tabular">{skillScores[skill].score}</span>
                  </dt>
                  <dd>
                    <ProgressBar value={skillScores[skill].score} size="sm" color={skillMeta[skill].color} label={`${skillMeta[skill].label} mastery`} />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-small text-fg-2">
              Speaking is your newest skill. A five-minute speaking session today would help it catch up.
            </p>
          </Card>
        </section>

        {/* Recommended */}
        <section aria-labelledby="rec-title">
          <SectionTitle id="rec-title">Recommended for you</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { href: "/practice/listening", icon: <Ear aria-hidden />, title: "Hear the difference", body: "bat, bet, bit: short vowel pairs", tag: "Listening, 4 min", tone: "var(--sk-listening)" },
              { href: "/stories/rainy-market", icon: <BookOpenText aria-hidden />, title: "A rainy market", body: "A 60-word story with audio", tag: "Reading, 2 min", tone: "var(--sk-reading)" },
              { href: "/speak/conversation/introduce-yourself", icon: <Mic aria-hidden />, title: "Introduce yourself", body: "Say your name and where you're from", tag: "Speaking, 5 min", tone: "var(--sk-speaking)" },
            ].map((r) => (
              <Link
                key={r.href}
                href={r.href}
                className="group flex flex-col gap-3 rounded-lg border border-line bg-surface p-5 transition-colors hover:border-line-strong"
              >
                <span className="grid size-10 place-items-center rounded-md text-white [&_svg]:size-5" style={{ background: r.tone }}>
                  {r.icon}
                </span>
                <span>
                  <span className="block font-bold">{r.title}</span>
                  <span className="block text-small text-fg-2">{r.body}</span>
                </span>
                <span className="mt-auto text-caption font-semibold text-fg-3">{r.tag}</span>
              </Link>
            ))}
          </div>
        </section>

        <p className="flex items-center gap-2 text-small text-fg-3">
          <Sparkles className="size-4" aria-hidden />
          Recommendations come from your weakest skills and the words you&apos;re about to forget.
        </p>
      </div>
    </ScreenState>
  );
}

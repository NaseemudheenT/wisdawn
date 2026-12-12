"use client";

import Link from "next/link";
import {
  Check,
  Flame,
  Gamepad2,
  Mic,
  Sparkles,
  Star,
  Trophy,
  Volume2,
} from "lucide-react";
import { Character, type CharacterId } from "@/components/art/characters";
import { cn } from "@/lib/cn";
import type { LearnerState } from "@/lib/learner-store";
import { currentLesson, dailyXpGoal, liveStreak, today } from "@/lib/progress";
import { speak } from "@/lib/speech";
import { useAudience } from "@/lib/use-audience";

/**
 * A part of the dashboard made for each age:
 * children meet their learning friends and collect stars; teens get a daily challenge; adults a ten-minute plan;
 * seniors a large, read-aloud start.
 */
export function AudienceCorner({ s }: { s: LearnerState }) {
  const audience = useAudience();
  if (audience === "child") return <Friends s={s} />;
  if (audience === "teen") return <Challenge s={s} />;
  if (audience === "senior") return <CalmStart s={s} />;
  return <Plan s={s} />;
}

const FRIENDS: {
  id: CharacterId;
  say: string;
  href: string;
  cta: string;
  icon: typeof Star;
}[] = [
  {
    id: "leo",
    say: "Let's learn a new word together!",
    href: "/learn",
    cta: "Learn",
    icon: Sparkles,
  },
  {
    id: "sunny",
    say: "Say it out loud with me!",
    href: "/speak",
    cta: "Speak",
    icon: Mic,
  },
  {
    id: "biscuit",
    say: "Want to play a word game?",
    href: "/practice",
    cta: "Play",
    icon: Gamepad2,
  },
];

function Friends({ s }: { s: LearnerState }) {
  const stars = Math.floor(s.xp / 10);
  return (
    <section
      aria-labelledby="friends-h"
      className="glass overflow-hidden rounded-xl p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="friends-h" className="font-display text-h3 font-[700]">
          Your learning friends
        </h2>
        <p className="inline-flex items-center gap-1.5 rounded-full bg-[rgb(255_196_58/0.2)] px-3 py-1 font-bold">
          <Star
            className="size-4 text-[#e8a400]"
            fill="currentColor"
            aria-hidden
          />{" "}
          {stars} {stars === 1 ? "star" : "stars"} collected
        </p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {FRIENDS.map((f, i) => (
          <Link
            key={f.id}
            href={f.href}
            className="kid-friend group flex flex-col items-center gap-2 rounded-2xl bg-subtle p-4 text-center transition-transform hover:-translate-y-1"
          >
            <span
              className="animate-float"
              style={{ animationDelay: `${i * 0.4}s` }}
            >
              <Character id={f.id} size={76} />
            </span>
            <span className="font-bold">{f.say}</span>
            <span className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 font-bold text-white group-hover:scale-105">
              <f.icon className="size-4" aria-hidden /> {f.cta}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Challenge({ s }: { s: LearnerState }) {
  const streak = liveStreak(s);
  const xp = today(s).xp;
  const target = 50;
  return (
    <section
      aria-labelledby="challenge-h"
      className="relative overflow-hidden rounded-xl bg-[linear-gradient(120deg,#6b2cff,#d63bff_55%,#ff4f9a)] p-5 text-white shadow-[0_18px_40px_-18px_#a03bff]"
    >
      <div className="flex flex-wrap items-center gap-4">
        <span
          className="grid size-14 place-items-center rounded-2xl bg-white/15"
          aria-hidden
        >
          <Trophy className="size-7" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="challenge-h" className="font-display text-h3 font-[700]">
            Today&apos;s challenge: hit {target} XP
          </h2>
          <p className="font-semibold text-white/85">
            {Math.min(xp, target)}/{target} XP ·{" "}
            <Flame className="inline size-4" aria-hidden /> {streak}-day streak
          </p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-white"
              style={{ width: `${Math.min(100, (xp / target) * 100)}%` }}
            />
          </div>
        </div>
        <Link
          href="/practice"
          className="inline-flex h-11 items-center rounded-full bg-white px-5 font-bold text-[#6b2cff]"
        >
          {xp >= target ? "Beat it again" : "Go for it"}
        </Link>
      </div>
    </section>
  );
}

function Plan({ s }: { s: LearnerState }) {
  const xp = today(s).xp;
  const goal = dailyXpGoal(s.profile);
  const steps = [
    { label: "One lesson", done: xp > 0, href: "/learn" },
    {
      label: "Review your mistakes",
      done: s.mistakes.length === 0 && xp > 0,
      href: "/mistakes",
    },
    { label: `Reach ${goal} XP`, done: xp >= goal, href: "/practice" },
  ];
  return (
    <section aria-labelledby="plan-h" className="glass rounded-xl p-5">
      <h2 id="plan-h" className="font-display text-h3 font-[700]">
        Your 10-minute plan
      </h2>
      <ol className="mt-3 grid gap-2 sm:grid-cols-3">
        {steps.map((st, i) => (
          <li key={st.label}>
            <Link
              href={st.href}
              className="flex items-center gap-3 rounded-xl bg-subtle px-3.5 py-3 font-semibold hover:bg-muted"
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full text-small font-bold",
                  st.done ? "bg-ok text-white" : "bg-elevated text-fg-2",
                )}
              >
                {st.done ? <Check className="size-4" aria-hidden /> : i + 1}
              </span>
              <span
                className={cn(st.done && "text-fg-2 line-through decoration-2")}
              >
                {st.label}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function CalmStart({ s }: { s: LearnerState }) {
  const next = currentLesson(s);
  const text = next
    ? `Your next lesson is ${next.title}. It takes about ten minutes. Take your time.`
    : "You have finished every lesson for now. Well done.";
  return (
    <section
      aria-labelledby="calm-h"
      className="glass grid gap-4 rounded-xl p-5"
    >
      <div className="min-w-0">
        <h2 id="calm-h" className="font-display text-h2 font-[700]">
          {next ? next.title : "All done for now"}
        </h2>
        <p className="mt-1 max-w-[60ch] text-lead text-fg-2">{text}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => speak(text, { rate: 0.85 })}
          className="inline-flex h-14 items-center gap-2 rounded-2xl border-2 border-line-strong px-5 text-lead font-bold"
        >
          <Volume2 className="size-6" aria-hidden /> Read aloud
        </button>
        {next ? (
          <Link
            href={`/lesson/${next.id}`}
            className="inline-flex h-14 items-center rounded-2xl bg-brand px-7 text-lead font-bold text-white"
          >
            Start the lesson
          </Link>
        ) : null}
      </div>
    </section>
  );
}

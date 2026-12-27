"use client";

import Link from "next/link";
import { useLearner } from "@/lib/learner-store";
import { wisdawnScore } from "@/lib/wisdawn-score";

/**
 * The Wisdawn Score on Home: the number, its tier, how far to the next tier, what it is made of, and the one most
 * useful next step. Calm and clear, like a credit score for learning.
 */
export function WisdawnScoreCard() {
  const s = useLearner();
  if (!s?.profile) return null;
  const w = wisdawnScore(s);
  const r = 46;
  const c = 2 * Math.PI * r;
  return (
    <section aria-labelledby="score-h" className="glass grid gap-5 rounded-xl p-5 sm:grid-cols-[auto_1fr] sm:items-center">
      <div className="relative mx-auto size-36">
        <svg viewBox="0 0 110 110" className="size-full -rotate-90" aria-hidden>
          <defs>
            <linearGradient id="score-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#5ff0ff" />
              <stop offset="1" stopColor="#6a45ee" />
            </linearGradient>
          </defs>
          <circle cx="55" cy="55" r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="9" />
          <circle cx="55" cy="55" r={r} fill="none" stroke="url(#score-ring)" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${c * (w.score / 1000)} ${c}`} />
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <span className="font-display text-[34px] font-[800] leading-none tabular-nums">{w.score}</span>
          <span className="text-caption font-bold text-fg-3">of 1000</span>
        </div>
      </div>
      <div className="grid gap-3">
        <div>
          <h2 id="score-h" className="font-display text-h3 font-[750]">
            Wisdawn Score · {w.tier}
          </h2>
          <p className="text-small font-semibold text-fg-2">{w.nextTier ? `${w.nextTier.at - w.score} points to ${w.nextTier.name}` : "The highest tier. Keep it shining."}</p>
          {w.nextTier ? (
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-subtle" role="progressbar" aria-label={`Progress to ${w.nextTier.name}`} aria-valuenow={Math.round(w.toNext * 100)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-[linear-gradient(90deg,#5ff0ff,#6a45ee)]" style={{ width: `${Math.round(w.toNext * 100)}%` }} />
            </div>
          ) : null}
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-5">
          {w.parts.map((p) => (
            <li key={p.id} className="text-caption font-semibold text-fg-2">
              <span className="block text-fg">{p.label}</span>
              <span className="tabular-nums">
                {p.points}/{p.max}
              </span>
            </li>
          ))}
        </ul>
        <p className="rounded-lg bg-subtle px-3 py-2 text-small font-bold">Next: {w.tip}</p>
        <div className="flex flex-wrap gap-3 text-small font-bold">
          <Link href="/achievements" className="text-fg-2 underline-offset-4 hover:underline">
            Achievements
          </Link>
          <Link href="/leagues" className="text-fg-2 underline-offset-4 hover:underline">
            Leaderboard
          </Link>
          <Link href="/quests" className="text-fg-2 underline-offset-4 hover:underline">
            Daily quests
          </Link>
        </div>
      </div>
    </section>
  );
}

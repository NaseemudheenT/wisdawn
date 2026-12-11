"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { RotateCcw, Star } from "lucide-react";
import { cn } from "@/lib/cn";
import { Character, characters, type CharacterId } from "@/components/art/characters";
import { useCountUp } from "@/lib/use-count-up";
import { confetti } from "@/lib/confetti";
import { playSfx } from "@/lib/sfx";
import { speak } from "@/lib/speech";
import { readLearner } from "@/lib/learner-store";

/**
 * The end of every challenge: a character comes out to celebrate, the score counts up
 * in a ring, up to three stars fill in, and the numbers that matter sit underneath.
 */
export function Finish({ title, score, stats = [], children, again }: { title: string; score?: number; stats?: { label: string; value: string }[]; children?: ReactNode; again?: () => void }) {
  const pct = score === undefined ? undefined : Math.max(0, Math.min(100, Math.round(score)));
  const stars = pct === undefined ? 3 : pct >= 90 ? 3 : pct >= 60 ? 2 : pct >= 30 ? 1 : 0;
  const who: CharacterId = stars === 3 ? "leo" : stars === 2 ? "sunny" : "biscuit";
  const line = stars === 3 ? "Magnificent! A royal result." : stars === 2 ? "Lovely work! You are getting stronger." : stars === 1 ? "Good start. Every try makes you better." : "Don't worry. Let's practise and try again!";
  const shown = useCountUp(pct ?? 0, { duration: 1100, delay: 450 });
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    playSfx("complete");
    if (stars >= 2) window.setTimeout(() => confetti({ count: stars === 3 ? 160 : 90, colors: ["#ffc43a", "#3552f0", "#22d3ee", "#ffffff", "#2fd08e"] }), 500);
    if (readLearner()?.sound) window.setTimeout(() => speak(line, characters[who].voice), 900);
  }, [stars, line, who]);
  const R = 52;
  const C = 2 * Math.PI * R;
  return (
    <div className="finish glass relative mx-auto grid max-w-2xl justify-items-center gap-5 overflow-hidden rounded-[32px] px-6 pb-8 pt-10 text-center">
      <div className="finish-rays pointer-events-none absolute -top-40 left-1/2 size-[520px] -translate-x-1/2" aria-hidden />
      <div className="relative flex items-end gap-4">
        <span className="animate-[finish-pop_0.7s_cubic-bezier(.2,1.4,.4,1)_both]">
          <Character id={who} size={112} />
        </span>
        {pct !== undefined ? (
          <div className="relative grid size-[132px] place-items-center">
            <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="60" cy="60" r={R} fill="none" stroke="var(--line)" strokeWidth="10" />
              <circle cx="60" cy="60" r={R} fill="none" stroke="url(#finish-grad)" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - shown / 100)} />
              <defs>
                <linearGradient id="finish-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#3552f0" />
                  <stop offset="1" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
            </svg>
            <span className="font-display text-[2.4rem] font-[700] tabular leading-none">
              {shown}
              <span className="text-h3">%</span>
            </span>
          </div>
        ) : null}
      </div>
      <div className="relative flex gap-2" aria-label={`${stars} of 3 stars`}>
        {[0, 1, 2].map((i) => (
          <Star key={i} className={cn("size-10 drop-shadow", i < stars ? "fill-[#ffc43a] text-[#e89a0c] animate-[finish-star_0.5s_cubic-bezier(.2,1.6,.4,1)_both]" : "fill-muted text-line-strong")} style={{ animationDelay: `${0.9 + i * 0.25}s` }} aria-hidden />
        ))}
      </div>
      <div className="relative">
        <p className="font-display text-h1 font-[700]">{title}</p>
        <p className="mt-1 font-semibold text-fg-2">
          <b className="text-fg">{characters[who].name}:</b> {line}
        </p>
      </div>
      {stats.length ? (
        <dl className="relative grid w-full max-w-md grid-cols-3 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-line bg-elevated/70 px-2 py-3">
              <dt className="text-caption font-bold text-fg-3">{s.label}</dt>
              <dd className="font-display text-h3 font-[700] tabular">{s.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="relative grid justify-items-center gap-3">{children}</div>
      {again ? (
        <button type="button" onClick={again} className="relative inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-bold text-white shadow-[0_4px_0_rgb(0_0_0/0.2)]">
          <RotateCcw className="size-4" aria-hidden /> Try again
        </button>
      ) : null}
    </div>
  );
}

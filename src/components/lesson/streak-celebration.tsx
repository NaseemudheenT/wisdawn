"use client";

import { useEffect } from "react";
import { Flame as FlameIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { confetti } from "@/lib/confetti";
import { Flame } from "@/components/art/flame";
import { playSfx } from "@/lib/sfx";

type Day = { key: string; day: string; xp: number; today: boolean };

/** Full-screen moment when a lesson extends the streak: the flame lights, the number rolls up, today's day fills. */
export function StreakCelebration({ from, to, week, onDone }: { from: number; to: number; week: Day[]; onDone: () => void }) {
  useEffect(() => {
    const t1 = window.setTimeout(() => {
      playSfx("complete");
      confetti({ y: 0.35, colors: ["#ff6a2b", "#ffb020", "#ffd84a", "#ff3b1f", "#fff2b0"], count: 120 });
    }, 900);
    return () => window.clearTimeout(t1);
  }, []);

  const message =
    to === 1 ? "You started a streak! Learn tomorrow to keep it going." : to < 7 ? "Keep it burning. Come back tomorrow." : to < 30 ? "What a run! You're building a real habit." : "Unstoppable. This is what mastery looks like.";

  return (
    <main id="main" className="relative mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-6 text-center">
      <div className="animate-pop">
        <Flame size={190} />
      </div>
      <div className="mt-4 flex h-[7.5rem] items-center justify-center overflow-hidden font-display text-[7rem] font-[700] leading-none text-[#ff7a1a] tabular [text-shadow:0_6px_30px_rgb(255_120_30/0.45)]">
        <span className="relative inline-block">
          {from !== to ? (
            <span className="absolute inset-0 [animation:count-roll-out_0.5s_ease-in_0.9s_both]" aria-hidden>
              {from}
            </span>
          ) : null}
          <span className={from !== to ? "inline-block [animation:count-roll-in_0.5s_cubic-bezier(0.34,1.56,0.64,1)_1.1s_both]" : "inline-block"}>{to}</span>
        </span>
      </div>
      <h1 className="font-display text-display font-[700] text-[#ff7a1a]">day streak!</h1>
      <p className="mt-2 max-w-[34ch] text-lead font-semibold text-fg-2">{message}</p>

      <ol className="glass mt-8 grid w-full grid-cols-7 gap-2 rounded-2xl p-4" aria-label="This week">
        {week.map((d, i) => (
          <li key={d.key} className="flex flex-col items-center gap-2">
            <span className={cn("text-small font-bold", d.today ? "text-[#ff7a1a]" : "text-fg-3")}>{d.day.slice(0, 2)}</span>
            <span
              className={cn("grid size-10 place-items-center rounded-full", d.xp > 0 ? "bg-[linear-gradient(160deg,#ffb84d,#ff6a2b)] text-white" : "bg-muted")}
              style={d.today ? { animation: `day-fill 0.6s cubic-bezier(0.34,1.56,0.64,1) ${1.2 + i * 0.02}s both` } : undefined}
            >
              {d.xp > 0 ? <FlameIcon className="size-5" fill="currentColor" aria-hidden /> : null}
            </span>
          </li>
        ))}
      </ol>

      <button
        type="button"
        onClick={onDone}
        autoFocus
        className="mt-10 h-14 w-full max-w-sm rounded-2xl bg-[linear-gradient(160deg,#ffa53a,#ff6a2b)] font-display text-h3 font-[700] text-white shadow-[0_6px_0_#c2410c] transition-transform active:translate-y-[4px] active:shadow-[0_2px_0_#c2410c]"
      >
        Continue
      </button>
      <p className="sr-only" aria-live="polite">
        {to} day streak
      </p>
    </main>
  );
}

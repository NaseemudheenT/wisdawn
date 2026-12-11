"use client";

import Link from "next/link";
import { BookmarkPlus, CalendarCheck, Check, Volume2, Wrench } from "lucide-react";
import { addWord, type LearnerState } from "@/lib/learner-store";
import { dayKey } from "@/lib/dates";
import { speak } from "@/lib/speech";
import { wordOfDay } from "@/data/word-of-day";

/** Word of the day, today's challenge and the tools shortcut, under the numbers on Home. */
export function TodayCards({ s }: { s: LearnerState }) {
  const day = dayKey();
  const w = wordOfDay(day);
  const saved = s.words.includes(w.word);
  const challengeDone = s.claimed.includes(`daily:${day}`);
  return (
    <section aria-label="Today" className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <article className="glass relative overflow-hidden rounded-xl p-5">
        <div className="pointer-events-none absolute -right-6 -top-10 size-40 rounded-full bg-[radial-gradient(circle,rgb(255_210_63/0.35),transparent_70%)]" aria-hidden />
        <p className="text-caption font-bold text-fg-2">Word of the day</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
          <h2 className="font-display text-h1 font-[700]">{w.word}</h2>
          <span className="text-small font-semibold italic text-fg-3">{w.type}</span>
        </div>
        <p className="mt-1 font-semibold">{w.meaning}</p>
        <p className="mt-2 font-serif-book text-[17px] text-fg-2">“{w.example}”</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => speak(`${w.word}. ${w.example}`)} className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-small font-bold text-white">
            <Volume2 className="size-4" aria-hidden /> Listen
          </button>
          <button type="button" onClick={() => addWord(w.word)} disabled={saved} className="inline-flex h-10 items-center gap-2 rounded-xl border-2 border-line px-4 text-small font-bold hover:border-line-strong disabled:opacity-70">
            {saved ? <Check className="size-4 text-ok" aria-hidden /> : <BookmarkPlus className="size-4" aria-hidden />}
            {saved ? "In my words" : "Save to my words"}
          </button>
        </div>
      </article>
      <div className="grid gap-3">
        <Link href="/tools/daily" className="glass flex items-center gap-4 rounded-xl p-4 transition-colors hover:border-line-strong">
          <span className={challengeDone ? "grid size-12 place-items-center rounded-2xl bg-ok-strong text-white" : "grid size-12 place-items-center rounded-2xl bg-brand text-white"}>
            {challengeDone ? <Check className="size-6" aria-hidden /> : <CalendarCheck className="size-6" aria-hidden />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold">Daily challenge</span>
            <span className="block text-small text-fg-2">{challengeDone ? "Done for today. See you tomorrow!" : "10 questions · bonus gems"}</span>
          </span>
        </Link>
        <Link href="/tools" className="glass flex items-center gap-4 rounded-xl p-4 transition-colors hover:border-line-strong">
          <span className="grid size-12 place-items-center rounded-2xl bg-[linear-gradient(160deg,#22d3ee,#0284c7)] text-white">
            <Wrench className="size-6" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold">All tools</span>
            <span className="block text-small text-fg-2">Flashcards, sound trainer, dictation, mock exam</span>
          </span>
        </Link>
      </div>
    </section>
  );
}

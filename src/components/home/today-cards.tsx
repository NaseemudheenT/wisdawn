"use client";

import Link from "next/link";
import { BookmarkPlus, Briefcase, CalendarCheck, Check, Library, Music2, Volume2, Zap } from "lucide-react";
import { audienceOf } from "@/lib/audience";
import { addWord, type LearnerState } from "@/lib/learner-store";
import { dayKey } from "@/lib/dates";
import { speak } from "@/lib/speech";
import { wordOfDay } from "@/data/word-of-day";
import { CharacterSays, type CharacterId } from "@/components/art/characters";

/** Word of the day, today's challenge and the tools shortcut, under the numbers on Home. */
export function TodayCards({ s }: { s: LearnerState }) {
  const day = dayKey();
  const w = wordOfDay(day, audienceOf(s.profile) === "child");
  const saved = s.words.includes(w.word);
  const challengeDone = s.claimed.includes(`daily:${day}`);
  // The third card fits the learner's age.
  const pick = {
    child: { href: "/rhymes", title: "Sing a rhyme", body: "Sing along as the words light up", icon: Music2, bg: "linear-gradient(160deg,#ffb347,#ff7a2e)" },
    teen: { href: "/tools/lightning", title: "Lightning round", body: "How many in 60 seconds?", icon: Zap, bg: "linear-gradient(160deg,#ffd86b,#e89a0c)" },
    adult: { href: "/situations", title: "Real-life English", body: "Work, travel and everyday talk", icon: Briefcase, bg: "linear-gradient(160deg,#22d3ee,#0284c7)" },
    senior: { href: "/books", title: "Read a classic", body: "Books read aloud, at your pace", icon: Library, bg: "linear-gradient(160deg,#a78bfa,#5b3fd6)" },
  }[audienceOf(s.profile)];
  const streak = s.days ? Object.keys(s.days).length : 0;
  const who: CharacterId = (["sunny", "leo", "biscuit"] as const)[Number(day.slice(-2)) % 3];
  const line =
    who === "sunny"
      ? challengeDone
        ? "You did today's challenge. I'm so proud of you!"
        : "A little English every day makes a big difference. Shall we start?"
      : who === "leo"
        ? `Today's word is “${w.word}”. Try to use it in a sentence before bedtime.`
        : streak > 1
          ? "Woof! Practice time keeps your streak alive. Ten questions, then a treat!"
          : "Woof! Ten quick questions? I'll fetch the first one!";
  return (
    <>
    <CharacterSays id={who} text={line} />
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
            <span className="block text-small text-fg-2">{challengeDone ? "Done for today. See you tomorrow!" : "10 questions · bonus credits"}</span>
          </span>
        </Link>
        <Link href={pick.href} className="glass flex items-center gap-4 rounded-xl p-4 transition-colors hover:border-line-strong">
          <span className="grid size-12 place-items-center rounded-2xl text-white" style={{ background: pick.bg }}>
            <pick.icon className="size-6" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold">{pick.title}</span>
            <span className="block text-small text-fg-2">{pick.body}</span>
          </span>
        </Link>
      </div>
    </section>
    </>
  );
}

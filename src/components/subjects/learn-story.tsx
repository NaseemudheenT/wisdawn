"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Eye, Lightbulb, Sparkles, Volume2, X } from "lucide-react";
import type { SubjectLesson } from "@/data/subjects";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/cn";

/**
 * The Learn step, taught the way good teachers do it rather than as a page to read:
 * 1. Guess first: one quick question before the lesson. Guessing, even wrongly, makes the answer stick
 *    (the "pretesting effect").
 * 2. One idea at a time: each idea arrives on its own card, with a "think about it" moment between them, so
 *    nobody faces a wall of text. "Show all" is there for people who prefer to read.
 * 3. The reveal: was your guess right? The answer, with why.
 * 4. Spot it in real life: the examples are cards to turn over.
 */
export function LearnStory({ lesson, onReady }: { lesson: SubjectLesson; onReady?: () => void }) {
  const q = lesson.check[0];
  const [guess, setGuess] = useState<number | null>(q ? null : -1);
  const [shown, setShown] = useState(1);
  const [turned, setTurned] = useState<number[]>([]);
  const all = shown >= lesson.learn.length;
  const guessed = guess !== null;

  return (
    <div className="grid gap-4">
      {/* 1. Guess first */}
      {q ? (
        <section className={cn("rounded-2xl p-4 transition-colors", guessed ? "bg-subtle/60" : "bg-ink-soft")}>
          <p className="flex items-center gap-2 text-small font-bold text-ink">
            <Lightbulb className="size-4" aria-hidden /> Guess first
          </p>
          <p className="mt-1 font-display text-h3 font-[650] leading-snug">{q.q}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {q.options.map((o, i) => (
              <button
                key={o}
                type="button"
                disabled={guessed}
                onClick={() => setGuess(i)}
                className={cn(
                  "min-h-10 rounded-full px-4 text-left text-small font-bold transition-colors",
                  guess === i ? "bg-brand text-white" : guessed ? "bg-surface/60 text-fg-3" : "bg-surface hover:bg-surface/80",
                )}
              >
                {o}
              </button>
            ))}
          </div>
          <p className="mt-2 text-caption font-semibold text-fg-3">{guessed ? "Hold that thought. You'll find out at the end of the idea." : "No pressure: a guess is enough. It helps the idea stick."}</p>
        </section>
      ) : null}

      {/* 2. One idea at a time */}
      {guessed ? (
        <section className="grid gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-h3 font-[650]">The idea</h2>
            <div className="flex gap-2">
              {!all ? (
                <button type="button" onClick={() => setShown(lesson.learn.length)} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-subtle px-3 text-small font-bold">
                  <Eye className="size-4" aria-hidden /> Show all
                </button>
              ) : null}
              <button type="button" onClick={() => speak(lesson.learn.slice(0, shown).join(" "), { label: lesson.title })} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-subtle px-3 text-small font-bold">
                <Volume2 className="size-4" aria-hidden /> Listen
              </button>
            </div>
          </div>
          <div className="flex gap-1.5" aria-hidden>
            {lesson.learn.map((_, i) => (
              <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-500", i < shown ? "bg-brand" : "bg-subtle")} />
            ))}
          </div>
          <AnimatePresence initial={false}>
            {lesson.learn.slice(0, shown).map((p, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
                className={cn("rounded-2xl border p-4", i === shown - 1 && !all ? "border-brand/40 bg-surface/80 shadow-sm" : "border-line bg-surface/50")}
              >
                <p className="text-caption font-bold text-fg-3">
                  Idea {i + 1} of {lesson.learn.length}
                </p>
                <p className="mt-1 text-lead leading-relaxed">{p}</p>
              </motion.div>
            ))}
          </AnimatePresence>
          {!all ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-subtle/50 p-3">
              <p className="text-small font-semibold text-fg-2">Think about it: how would you explain this to a friend in one sentence?</p>
              <button type="button" onClick={() => setShown((n) => n + 1)} className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-small font-bold text-white">
                Next idea <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* 3. The reveal */}
      {guessed && all && q && guess !== null && guess >= 0 ? (
        <motion.section initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className={cn("rounded-2xl p-4", guess === q.answer ? "bg-ok-soft" : "bg-subtle/70")}>
          <p className="flex items-center gap-2 font-display text-h3 font-[700]">
            {guess === q.answer ? <Check className="size-5 text-ok" strokeWidth={3} aria-hidden /> : <Sparkles className="size-5 text-ink" aria-hidden />}
            {guess === q.answer ? "Your guess was right" : "Now you know"}
          </p>
          <p className="mt-1 font-semibold">
            {q.q} <span className="text-ink">{q.options[q.answer]}</span>
          </p>
          <p className="mt-1 text-small font-semibold text-fg-2">{q.why}</p>
        </motion.section>
      ) : null}

      {/* 4. Spot it in real life */}
      {guessed && all ? (
        <section className="grid gap-2">
          <p className="text-small font-bold text-ink">Spot it in real life</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {lesson.examples.map((e, i) => {
              const open = turned.includes(i);
              return (
                <button
                  key={e}
                  type="button"
                  aria-expanded={open}
                  onClick={() => {
                    setTurned((t) => (open ? t.filter((x) => x !== i) : [...t, i]));
                    if (!open && turned.length + 1 === lesson.examples.length) onReady?.();
                  }}
                  className="group relative min-h-24 rounded-2xl text-left [perspective:800px]"
                >
                  <motion.span
                    animate={{ rotateY: open ? 180 : 0 }}
                    transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                    className="absolute inset-0 block [transform-style:preserve-3d]"
                  >
                    <span className="absolute inset-0 grid place-items-center rounded-2xl bg-ink-soft p-3 text-center font-bold text-ink [backface-visibility:hidden]">
                      Example {i + 1}: tap to see it
                    </span>
                    <span className="absolute inset-0 flex items-center rounded-2xl border border-line bg-surface p-3 font-semibold [backface-visibility:hidden] [transform:rotateY(180deg)]">
                      {e}
                    </span>
                  </motion.span>
                  <span className="invisible block p-3 font-semibold">{e}</span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}
      {q && guess === null ? (
        <button type="button" onClick={() => setGuess(-1)} className="justify-self-start text-small font-bold text-fg-3 underline">
          <X className="mr-1 inline size-3.5" aria-hidden />
          Skip the guess
        </button>
      ) : null}
    </div>
  );
}

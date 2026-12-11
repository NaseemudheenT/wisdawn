"use client";

import { useEffect, useState } from "react";
import { Check, Clock, Volume2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { speak } from "@/lib/speech";
import { playSfx } from "@/lib/sfx";
import type { Question } from "@/lib/questions";

export type QuizResult = { correct: number; total: number; answers: { q: Question; chosen: number | null; ok: boolean }[]; seconds: number };

/**
 * A fast multiple-choice quiz: one question at a time, instant feedback, keys 1–4.
 * With a time limit it becomes a race (lightning round, mock exam); `next` can
 * choose the following question from the answers so far (placement test).
 */
export function Quiz({
  questions,
  timeLimit,
  next,
  maxQuestions,
  onFinish,
  feedback = true,
}: {
  questions: Question[];
  timeLimit?: number;
  next?: (answers: QuizResult["answers"]) => Question | null;
  maxQuestions?: number;
  onFinish: (r: QuizResult) => void;
  feedback?: boolean;
}) {
  const [answers, setAnswers] = useState<QuizResult["answers"]>([]);
  const [current, setCurrent] = useState<Question | null>(questions[0] ?? null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [started] = useState(() => Date.now());
  const [now, setNow] = useState(started);
  const total = maxQuestions ?? questions.length;
  const left = timeLimit ? Math.max(0, timeLimit - Math.floor((now - started) / 1000)) : null;

  const finish = (list: QuizResult["answers"]) => onFinish({ correct: list.filter((a) => a.ok).length, total: list.length, answers: list, seconds: Math.round((Date.now() - started) / 1000) });

  useEffect(() => {
    if (!timeLimit) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [timeLimit]);

  useEffect(() => {
    if (left === 0) {
      const id = window.setTimeout(() => finish(answers), 0);
      return () => window.clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finish once when time runs out
  }, [left === 0]);

  const advance = (list: QuizResult["answers"]) => {
    setChosen(null);
    if (list.length >= total) return finish(list);
    const q = next ? next(list) : questions[list.length] ?? null;
    if (!q) return finish(list);
    setCurrent(q);
  };

  const choose = (i: number) => {
    if (!current || chosen !== null) return;
    const ok = i === current.answer;
    const list = [...answers, { q: current, chosen: i, ok }];
    setAnswers(list);
    setChosen(i);
    playSfx(ok ? "correct" : "wrong");
    if (!feedback || timeLimit) window.setTimeout(() => advance(list), ok ? 350 : 900);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 4) choose(n - 1);
      if (e.key === "Enter" && chosen !== null && feedback && !timeLimit) advance(answers);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!current) return <p className="text-fg-2">There are no questions here yet.</p>;
  const done = answers.length;
  return (
    <div className="glass mx-auto grid max-w-2xl gap-5 rounded-3xl p-6">
      <div className="flex items-center gap-3">
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-[linear-gradient(90deg,#2ee6c5,#3d5cff)] transition-[width] duration-500" style={{ width: `${(done / total) * 100}%` }} />
        </div>
        <span className="text-small font-bold text-fg-2 tabular">
          {Math.min(done + 1, total)}/{total}
        </span>
        {left !== null ? (
          <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-small font-bold tabular", left <= 10 ? "bg-bad-soft text-bad" : "bg-subtle text-fg")}>
            <Clock className="size-4" aria-hidden /> {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </span>
        ) : null}
      </div>
      <p className="text-caption font-bold text-fg-3">{current.unitTitle}</p>
      {current.examples?.length ? (
        <ul className="grid gap-1 rounded-2xl bg-subtle p-3 text-small font-semibold">
          {current.examples.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      ) : null}
      <div className="flex items-start gap-3">
        {current.audio ? (
          <button type="button" onClick={() => speak(current.audio!)} className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white" aria-label="Listen">
            <Volume2 className="size-5" aria-hidden />
          </button>
        ) : null}
        <p className="font-display text-h2 font-[600] leading-snug">{current.prompt}</p>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {current.options.map((o, i) => {
          const isRight = chosen !== null && i === current.answer;
          const isWrong = chosen === i && i !== current.answer;
          return (
            <button
              key={`${o}-${i}`}
              type="button"
              onClick={() => choose(i)}
              disabled={chosen !== null}
              className={cn(
                "flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold transition-colors",
                isRight ? "border-ok bg-ok-soft" : isWrong ? "border-bad bg-bad-soft" : "border-line hover:border-ink",
              )}
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-lg border-2 border-line text-caption text-fg-3">{i + 1}</span>
              <span className="flex-1">{o}</span>
              {isRight ? <Check className="size-5 text-ok" aria-hidden /> : isWrong ? <X className="size-5 text-bad" aria-hidden /> : null}
            </button>
          );
        })}
      </div>
      {chosen !== null && feedback && !timeLimit ? (
        <div className={cn("flex flex-wrap items-center gap-3 rounded-2xl p-4", chosen === current.answer ? "bg-ok-soft" : "bg-bad-soft")}>
          <p className="min-w-0 flex-1 text-small font-semibold">
            <span className="font-bold">{chosen === current.answer ? "Correct. " : `Answer: ${current.options[current.answer]}. `}</span>
            {current.explanation}
          </p>
          <button type="button" onClick={() => advance(answers)} className="h-11 rounded-xl bg-brand px-5 font-bold text-white">
            Continue
          </button>
        </div>
      ) : null}
    </div>
  );
}

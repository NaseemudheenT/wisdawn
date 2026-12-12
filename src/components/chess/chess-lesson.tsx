"use client";

import { Chess, type Square } from "chess.js";
import { Check, Lightbulb, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CharacterSays } from "@/components/art/characters";
import { cn } from "@/lib/cn";
import { confetti } from "@/lib/confetti";
import { logActivity } from "@/lib/learner-store";
import { playSfx } from "@/lib/sfx";
import type { ChessCourseLesson } from "@/data/chess-lessons";
import { Board2D } from "./board-2d";
import type { BoardTheme, PieceSet } from "./board-themes";

type Feedback = { ok: boolean; text: string } | null;

/**
 * One chess lesson, played like a Wisdawn lesson: Leo explains, the board shows it (a move can play out slowly, like
 * a short film), then you do it yourself. Right answers chime, wrong ones shake and give a hint. Finishing earns XP.
 */
export function ChessLessonPlayer({ lesson, board, pieces, onClose, onDone }: { lesson: ChessCourseLesson; board: BoardTheme; pieces: PieceSet; onClose: () => void; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [fen, setFen] = useState(() => ("fen" in lesson.steps[0] && lesson.steps[0].fen) || "");
  const [selected, setSelected] = useState<string | null>(null);
  const [tapped, setTapped] = useState<Set<string>>(new Set());
  const [picked, setPicked] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const [hint, setHint] = useState(false);
  const [finished, setFinished] = useState(false);
  const started = useRef(0);
  const step = lesson.steps[i];

  useEffect(() => {
    started.current = Date.now();
  }, []);

  // A "show" step with a demo plays its move slowly, again and again, like a short film.
  useEffect(() => {
    if (step.kind !== "show" || !step.demo) return;
    const [from, to] = step.demo;
    let on = true;
    const play = () => {
      const g = new Chess(step.fen);
      g.move({ from, to, promotion: "q" });
      if (!on) return;
      setFen(g.fen());
      setLast({ from, to });
      playSfx("tap");
      window.setTimeout(() => {
        if (!on) return;
        setFen(step.fen);
        setLast(null);
      }, 1600);
    };
    const t0 = window.setTimeout(play, 700);
    const loop = window.setInterval(play, 3200);
    return () => {
      on = false;
      window.clearTimeout(t0);
      window.clearInterval(loop);
    };
  }, [step]);

  const game = useMemo(() => (step.kind === "move" ? new Chess(step.fen) : null), [step]);
  const targets = useMemo(() => {
    if (!game || !selected) return new Set<string>();
    return new Set(game.moves({ square: selected as Square, verbose: true }).map((m) => m.to));
  }, [game, selected]);

  const go = (n: number) => {
    const s = lesson.steps[n];
    setI(n);
    setFen("fen" in s && s.fen ? s.fen : "");
    setSelected(null);
    setTapped(new Set());
    setPicked(null);
    setFeedback(null);
    setWrong(null);
    setLast(null);
    setHint(false);
  };
  const right = (text: string) => {
    playSfx("correct");
    setFeedback({ ok: true, text });
  };
  const miss = (text: string, sq?: string) => {
    playSfx("wrong");
    setFeedback({ ok: false, text });
    if (sq) {
      setWrong(sq);
      window.setTimeout(() => setWrong(null), 500);
    }
  };

  const onSquare = (sq: Square) => {
    if (feedback?.ok) return;
    if (step.kind === "tap") {
      const next = new Set(tapped);
      if (next.has(sq)) next.delete(sq);
      else next.add(sq);
      setTapped(next);
      setFeedback(null);
      return;
    }
    if (step.kind !== "move" || !game) return;
    const piece = game.get(sq);
    if (selected && targets.has(sq)) {
      const g = new Chess(step.fen);
      const m = g.move({ from: selected, to: sq, promotion: "q" });
      setFen(g.fen());
      setLast({ from: m.from, to: m.to });
      setSelected(null);
      const tos = Array.isArray(step.to) ? step.to : [step.to];
      if (tos.includes(m.to) && (!step.from || step.from === m.from)) {
        right(g.isCheckmate() ? "Checkmate! Brilliant." : ["Excellent!", "Well played!", "That's it!", "Perfect!"][i % 4]);
      } else {
        miss(step.hint, m.to);
        window.setTimeout(() => {
          setFen(step.fen);
          setLast(null);
        }, 900);
      }
      return;
    }
    setSelected(piece && piece.color === "w" ? sq : null);
  };

  const check = () => {
    if (step.kind === "tap") {
      const want = new Set(step.squares);
      const ok = want.size === tapped.size && [...want].every((q) => tapped.has(q));
      if (ok) right("Exactly right!");
      else miss(step.hint);
    } else if (step.kind === "quiz" && picked !== null) {
      if (picked === step.answer) right(step.why);
      else miss(step.why);
    }
  };

  const next = () => {
    if (i + 1 < lesson.steps.length) go(i + 1);
    else {
      setFinished(true);
      playSfx("complete");
      confetti({ count: 140 });
      logActivity({ key: `chess-lesson-${lesson.id}`, title: `Chess lesson: ${lesson.title}`, xp: 10, seconds: Math.round((Date.now() - started.current) / 1000) });
      onDone();
    }
  };

  const canCheck = (step.kind === "tap" && tapped.size > 0) || (step.kind === "quiz" && picked !== null);
  const progress = (i + (feedback?.ok || step.kind === "show" ? 1 : 0)) / lesson.steps.length;

  if (finished)
    return (
      <div className="glass mx-auto grid max-w-xl justify-items-center gap-4 rounded-3xl p-8 text-center">
        <span className="text-[56px] leading-none" aria-hidden>
          {lesson.icon}
        </span>
        <h2 className="font-display text-h2 font-[700]">Lesson complete!</h2>
        <p className="text-fg-2">
          {lesson.title}: {lesson.goal}. <span className="font-bold text-fg">+10 XP</span>
        </p>
        <button type="button" onClick={onClose} className="liquid-btn liquid-brand h-12 rounded-full px-8 font-bold text-white">
          Continue
        </button>
      </div>
    );

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onClose} aria-label="Leave the lesson" className="grid size-10 shrink-0 place-items-center rounded-full text-fg-2 hover:bg-subtle">
          <X className="size-5" aria-hidden />
        </button>
        <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-subtle" role="progressbar" aria-valuemin={0} aria-valuemax={lesson.steps.length} aria-valuenow={i + 1} aria-label="Lesson progress">
          <div className="h-full rounded-full bg-[linear-gradient(90deg,#2fb86a,#6ff3c4)] transition-[width] duration-500" style={{ width: `${Math.max(4, progress * 100)}%` }} />
        </div>
      </div>

      <CharacterSays id="leo" text={step.say} size={72} />

      {step.kind === "quiz" ? (
        <div className="grid gap-2.5" role="radiogroup" aria-label={step.say}>
          {step.options.map((o, k) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={picked === k}
              disabled={Boolean(feedback?.ok)}
              onClick={() => {
                setPicked(k);
                setFeedback(null);
              }}
              className={cn(
                "glass rounded-2xl border-2 px-4 py-3.5 text-left font-bold transition-colors",
                picked === k ? "border-[#4f5bff] bg-[rgb(79_91_255/0.1)]" : "border-transparent",
                feedback && picked === k && (feedback.ok ? "border-[#2fb86a]" : "border-[#ff5a5f]"),
              )}
            >
              {o}
            </button>
          ))}
        </div>
      ) : (
        <div className="mx-auto w-full max-w-[460px]">
          <Board2D
            fen={fen}
            board={board}
            pieces={pieces}
            selected={selected}
            targets={targets}
            last={last}
            hint={hint && step.kind === "move" && step.from ? { from: step.from, to: Array.isArray(step.to) ? step.to[0] : step.to } : null}
            marks={step.kind === "tap" ? tapped : step.kind === "show" ? new Set(step.marks ?? []) : new Set(step.kind === "move" ? (step.marks ?? []) : [])}
            wrong={wrong}
            onSquare={step.kind === "show" ? undefined : onSquare}
            label="Lesson board"
          />
        </div>
      )}

      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3",
          feedback ? (feedback.ok ? "bg-[rgb(47_184_106/0.16)]" : "bg-[rgb(255_90_95/0.14)]") : "glass",
        )}
        aria-live="polite"
      >
        <p className={cn("min-w-0 flex-1 font-bold", feedback ? (feedback.ok ? "text-[#178a4c] dark:text-[#6ff3c4]" : "text-bad-strong") : "text-fg-2")}>
          {feedback ? (
            <span className="flex items-start gap-2">
              {feedback.ok ? <Check className="mt-0.5 size-5 shrink-0" aria-hidden /> : <X className="mt-0.5 size-5 shrink-0" aria-hidden />}
              {feedback.text}
            </span>
          ) : step.kind === "move" ? (
            "Tap a piece, then where it should go."
          ) : step.kind === "tap" ? (
            "Tap the squares, then check."
          ) : step.kind === "quiz" ? (
            "Choose an answer."
          ) : (
            "Watch the board."
          )}
        </p>
        <div className="flex gap-2">
          {step.kind === "move" && !feedback?.ok ? (
            <button type="button" onClick={() => setHint(true)} className="liquid-btn liquid-clear inline-flex h-11 items-center gap-1.5 rounded-full px-4 font-bold">
              <Lightbulb className="size-4" aria-hidden /> Hint
            </button>
          ) : null}
          {step.kind === "show" || feedback?.ok ? (
            <button type="button" onClick={next} className="liquid-btn liquid-green h-11 rounded-full px-7 font-bold text-white">
              {i + 1 < lesson.steps.length ? "Continue" : "Finish"}
            </button>
          ) : step.kind === "tap" || step.kind === "quiz" ? (
            <button type="button" onClick={check} disabled={!canCheck} className="liquid-btn liquid-brand h-11 rounded-full px-7 font-bold text-white disabled:opacity-50">
              Check
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

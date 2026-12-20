"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Flame, Heart, RotateCcw, Share2, Star, Timer, X, Zap } from "lucide-react";
import { ShareSheet } from "@/components/ui/share-sheet";
import { motion, AnimatePresence } from "motion/react";
import type { SubjectQuestion } from "@/data/subjects";
import { playSfx } from "@/lib/sfx";
import { cn } from "@/lib/cn";

const SECONDS = 20;
export type ChallengeResult = { right: number; total: number; stars: number; best: number; points: number };

/**
 * The challenge round: one question at a time against the clock, three lives, and a combo that multiplies points
 * for every answer in a row. Each answer is explained straight away, like a coach would. Stars at the end:
 * three for a perfect round.
 */
export function ChallengeRound({ questions, onAnswer, onDone, share }: { questions: SubjectQuestion[]; onAnswer: (i: number, ok: boolean) => void; onDone: (r: ChallengeResult) => void; share?: { lesson: string; subject: string; url: string } }) {
  const [sharing, setSharing] = useState(false);
  const [order, setOrder] = useState<number[]>(() => questions.map((_, i) => i));
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [points, setPoints] = useState(0);
  const [right, setRight] = useState(0);
  const [left, setLeft] = useState(SECONDS);
  const [over, setOver] = useState<ChallengeResult | null>(null);
  const reported = useRef(false);
  const qi = order[at];
  const q = questions[qi];
  const timedOut = picked === -1;

  useEffect(() => {
    if (over || picked !== null) return;
    const id = window.setInterval(() => setLeft((s) => s - 1), 1000);
    return () => window.clearInterval(id);
  }, [over, picked, at]);
  useEffect(() => {
    if (left > 0 || picked !== null || over) return;
    const t = window.setTimeout(() => choose(-1), 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  function choose(k: number) {
    if (picked !== null || over) return;
    const ok = k === q.answer;
    setPicked(k);
    onAnswer(qi, ok);
    playSfx(ok ? "correct" : "wrong");
    if (ok) {
      const c = combo + 1;
      setCombo(c);
      setBest((b) => Math.max(b, c));
      setRight((r) => r + 1);
      setPoints((p) => p + 100 * Math.min(c, 4) + left * 5);
    } else {
      setCombo(0);
      setLives((l) => l - 1);
    }
  }
  const next = () => {
    const end = at + 1 >= order.length || lives <= 0;
    if (end) {
      const total = questions.length;
      const r = { right, total, best, points, stars: right === total ? 3 : right >= Math.ceil(total * 0.6) ? 2 : right > 0 ? 1 : 0 };
      setOver(r);
      if (!reported.current) {
        reported.current = true;
        onDone(r);
      }
      playSfx("complete");
      return;
    }
    setAt((x) => x + 1);
    setPicked(null);
    setLeft(SECONDS);
  };
  const again = () => {
    const o = questions.map((_, i) => i).sort(() => Math.random() - 0.5);
    setOrder(o);
    setAt(0);
    setPicked(null);
    setLives(3);
    setCombo(0);
    setBest(0);
    setPoints(0);
    setRight(0);
    setLeft(SECONDS);
    setOver(null);
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (over) return;
      const n = Number(e.key);
      if (picked === null && n >= 1 && n <= q.options.length) choose(n - 1);
      else if (picked !== null && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  if (over)
    return (
      <div className="grid justify-items-center gap-4 rounded-[26px] bg-[linear-gradient(160deg,#1f2fa8,#0d1450)] p-6 text-center text-white">
        <div className="flex gap-2" aria-label={`${over.stars} of 3 stars`}>
          {[0, 1, 2].map((i) => (
            <motion.span key={i} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.15 + i * 0.18, type: "spring", stiffness: 260, damping: 14 }}>
              <Star className={cn("size-12", i < over.stars ? "fill-[#ffd25a] text-[#ffd25a]" : "text-white/25")} aria-hidden />
            </motion.span>
          ))}
        </div>
        <p className="font-display text-h2 font-[700]">{over.stars === 3 ? "Perfect round!" : over.stars === 2 ? "Great round!" : over.stars === 1 ? "Good start" : "Keep going"}</p>
        <div className="grid w-full max-w-sm grid-cols-3 gap-2 text-small font-bold">
          <span className="rounded-2xl bg-white/10 p-3"><span className="block font-display text-h3">{over.right}/{over.total}</span>right</span>
          <span className="rounded-2xl bg-white/10 p-3"><span className="block font-display text-h3">{over.best}</span>best combo</span>
          <span className="rounded-2xl bg-white/10 p-3"><span className="block font-display text-h3">{over.points}</span>points</span>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={again} className="inline-flex h-11 items-center gap-2 rounded-full bg-white/15 px-5 font-bold hover:bg-white/25">
            <RotateCcw className="size-4" aria-hidden /> Play again
          </button>
          {share ? (
            <button type="button" onClick={() => setSharing(true)} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 font-bold text-[#121a5c]">
              <Share2 className="size-4" aria-hidden /> Share
            </button>
          ) : null}
        </div>
        {share ? (
          <ShareSheet
            open={sharing}
            onClose={() => setSharing(false)}
            item={{ title: `${share.lesson}: challenge round`, big: `${over.points} points`, line: `${over.stars} of 3 stars, ${over.right} of ${over.total} right, best combo ${over.best}. Can you beat it?`, text: `I scored ${over.points} points in the ${share.subject} challenge on Wisdawn. Can you beat it?`, url: share.url, file: "wisdawn-challenge.png" }}
          />
        ) : null}
      </div>
    );

  return (
    <div className="grid gap-4 rounded-[26px] bg-[linear-gradient(160deg,#1f2fa8,#0d1450)] p-5 text-white sm:p-6">
      <div className="flex items-center gap-3 text-small font-bold">
        <span className="flex gap-1" aria-label={`${lives} lives left`}>
          {[0, 1, 2].map((i) => <Heart key={i} className={cn("size-5", i < lives ? "fill-[#ff5a7a] text-[#ff5a7a]" : "text-white/25")} aria-hidden />)}
        </span>
        <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1", combo >= 2 ? "bg-[#ff9d2e] text-[#2b1200]" : "bg-white/10")} aria-live="polite">
          <Flame className="size-4" aria-hidden /> {combo >= 2 ? `Combo ×${Math.min(combo, 4)}` : "Combo"}
        </span>
        <span className="ml-auto inline-flex items-center gap-1 tabular-nums"><Zap className="size-4" aria-hidden /> {points}</span>
        <span className={cn("inline-flex items-center gap-1 tabular-nums", left <= 5 && picked === null && "text-[#ff8a8a]")} aria-label={`${left} seconds left`}><Timer className="size-4" aria-hidden /> {Math.max(0, left)}s</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
        <div className="h-full rounded-full bg-white transition-[width] duration-1000 ease-linear" style={{ width: `${(Math.max(0, left) / SECONDS) * 100}%` }} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={`${at}-${qi}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.22 }} className="grid gap-3">
          <p className="text-caption font-bold text-white/70">Question {at + 1} of {order.length}</p>
          <p className="font-display text-h3 font-[700] leading-snug">{q.q}</p>
          <div className="grid gap-2">
            {q.options.map((o, k) => {
              const shown = picked !== null;
              return (
                <button
                  key={o}
                  type="button"
                  onClick={() => choose(k)}
                  disabled={shown}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition-[transform,background-color,border-color] active:scale-[0.98]",
                    !shown && "border-white/20 bg-white/5 hover:border-white/60 hover:bg-white/10",
                    shown && k === q.answer && "border-[#5be39b] bg-[#5be39b]/20",
                    shown && picked === k && k !== q.answer && "border-[#ff6b81] bg-[#ff6b81]/20",
                    shown && picked !== k && k !== q.answer && "border-white/10 opacity-50",
                  )}
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/15 text-caption font-bold">{k + 1}</span>
                  <span className="flex-1">{o}</span>
                  {shown && k === q.answer ? <Check className="size-5 text-[#5be39b]" aria-label="Right answer" /> : null}
                  {shown && picked === k && k !== q.answer ? <X className="size-5 text-[#ff6b81]" aria-label="Your answer" /> : null}
                </button>
              );
            })}
          </div>
          {picked !== null ? (
            <div className="grid gap-3 rounded-2xl bg-white/10 p-3 text-small">
              <p><span className="font-bold">{picked === q.answer ? "Right! " : timedOut ? "Time's up. " : "Not quite. "}</span>{q.why}</p>
              <button type="button" onClick={next} autoFocus className="h-11 rounded-full bg-white font-bold text-[#121a5c]">
                {at + 1 >= order.length || lives <= 0 ? "See my score" : "Next question"}
              </button>
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

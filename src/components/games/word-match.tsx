"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Play, Puzzle, RotateCcw, Star, Timer, Trophy, X } from "lucide-react";
import { useLearner, recordGame } from "@/lib/learner-store";
import { useActiveCourse, learnHref } from "@/lib/active-course";
import { matchPairs, type MatchPair } from "@/lib/games";
import { shortCourseForId } from "@/data/short-courses";
import { dayKey } from "@/lib/dates";
import { weekStart } from "@/lib/progress";
import { playSfx } from "@/lib/sfx";
import { CourseIcon, RichText } from "@/components/ui/glyph";
import { cn } from "@/lib/cn";

type Phase = "ready" | "play" | "done";
type Tile = { id: number; text: string; pair: number };

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
const stars = (mistakes: number) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);

function shuffled<T>(list: T[]) {
  const a = [...list];
  for (let k = a.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}

/**
 * Word Match: six pairs from the learner's own course (a word and its meaning in a language, a question and its
 * answer in a subject), against the clock. Tap one on each side; a right pair locks in green, a wrong one shakes.
 * Fast with no mistakes earns three stars; the fastest time per course is kept.
 */
export function WordMatch() {
  const s = useLearner();
  const course = useActiveCourse();
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("ready");
  const [pairs, setPairs] = useState<MatchPair[]>([]);
  const [left, setLeft] = useState<Tile[]>([]);
  const [right, setRight] = useState<Tile[]>([]);
  const [pickL, setPickL] = useState<number | null>(null);
  const [pickR, setPickR] = useState<number | null>(null);
  const [found, setFound] = useState<Set<number>>(new Set());
  const [wrong, setWrong] = useState<{ l: number; r: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [sec, setSec] = useState(0);
  const [result, setResult] = useState<{ xp: number; best: boolean; prevBest: number } | null>(null);
  const started = useRef(0);
  const chess = course.id === "chess";
  const words = Boolean(shortCourseForId(course.id) && !shortCourseForId(course.id)?.code);
  const what = words ? { a: "word", b: "meaning" } : { a: "question", b: "answer" };
  const best = s?.games?.match?.[course.id] ?? 0;
  const available = useMemo(() => (s && !chess ? matchPairs(s, course.id).length : 0), [s, chess, course.id]);

  const begin = () => {
    if (!s) return;
    const p = matchPairs(s, course.id);
    setPairs(p);
    setLeft(shuffled(p.map((x, k) => ({ id: k, text: x.left, pair: k }))));
    setRight(shuffled(p.map((x, k) => ({ id: k, text: x.right, pair: k }))));
    setFound(new Set());
    setPickL(null);
    setPickR(null);
    setWrong(null);
    setMistakes(0);
    setSec(0);
    setResult(null);
    started.current = performance.now();
    setPhase("play");
  };

  // the clock counts up while playing
  useEffect(() => {
    if (phase !== "play") return;
    const t = window.setInterval(() => setSec(Math.floor((performance.now() - started.current) / 1000)), 250);
    return () => window.clearInterval(t);
  }, [phase]);

  // a pick on each side: check it
  useEffect(() => {
    if (pickL === null || pickR === null) return;
    const l = left.find((t) => t.id === pickL);
    const r = right.find((t) => t.id === pickR);
    if (!l || !r) return;
    if (l.pair === r.pair) {
      playSfx("correct");
      const next = new Set(found).add(l.pair);
      const t = window.setTimeout(() => {
        setFound(next);
        setPickL(null);
        setPickR(null);
        if (next.size === pairs.length) {
          const total = Math.max(1, Math.round((performance.now() - started.current) / 1000));
          setSec(total);
          setPhase("done");
        }
      }, 0);
      return () => window.clearTimeout(t);
    }
    playSfx("wrong");
    const t0 = window.setTimeout(() => {
      setWrong({ l: pickL, r: pickR });
      setMistakes((m) => m + 1);
    }, 0);
    const t = window.setTimeout(() => {
      setWrong(null);
      setPickL(null);
      setPickR(null);
    }, 650);
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t);
    };
  }, [pickL, pickR, left, right, found, pairs.length]);

  // the end: save once
  useEffect(() => {
    if (phase !== "done" || result) return;
    const t = window.setTimeout(() => {
      const r = recordGame({ game: "match", course: course.id, score: sec, correct: pairs.length, answered: pairs.length + mistakes, seconds: sec, week: weekStart(dayKey()) });
      setResult(r);
      playSfx(r.best ? "levelup" : "complete");
    }, 0);
    return () => window.clearTimeout(t);
  }, [phase, result, course.id, sec, pairs.length, mistakes]);

  if (!s) return <div className="h-96 animate-pulse rounded-3xl bg-subtle" aria-busy="true" />;

  if (chess)
    return (
      <Card>
        <p className="font-display text-h3 font-[700]">Chess has its own games</p>
        <p className="font-semibold text-fg-2">Play puzzles and the computer on the royal board.</p>
        <Link href="/chess?tab=play" className="mt-2 inline-flex h-12 items-center rounded-2xl bg-brand px-6 font-bold text-white">Open chess</Link>
      </Card>
    );

  if (phase === "ready")
    return (
      <Card>
        <span className="relative grid size-24 place-items-center rounded-[28px] bg-[linear-gradient(145deg,#2f6bff,#3fd0ff)] text-white shadow-[0_18px_40px_-16px_rgb(47_107_255/0.9)]">
          <Puzzle className="size-12" aria-hidden />
          <span className="absolute -bottom-2 -right-2 grid size-10 place-items-center rounded-2xl bg-white shadow-md">
            <CourseIcon id={course.id} size={22} />
          </span>
        </span>
        <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-[800] leading-tight">Word Match</h1>
        <p className="max-w-[42ch] font-semibold text-fg-2">
          Match each {course.name} {what.a} with its {what.b}. Finish fast with no mistakes for three stars.
        </p>
        <div className="flex flex-wrap justify-center gap-2 text-small font-bold">
          <Chip icon={Puzzle}>{available || 6} pairs</Chip>
          <Chip icon={Trophy}>Best: {best ? clock(best) : "none yet"}</Chip>
          <Chip icon={Star}>Up to three stars</Chip>
        </div>
        {available >= 4 ? (
          <button type="button" onClick={begin} className="mt-2 inline-flex h-14 items-center gap-2 rounded-2xl bg-[linear-gradient(145deg,#2f6bff,#1f4fd6)] px-9 font-display text-[1.2rem] font-[700] text-white shadow-[0_8px_0_#16389a] transition-transform active:translate-y-1 active:shadow-[0_4px_0_#16389a]">
            <Play className="size-5 fill-current" aria-hidden /> Start
          </button>
        ) : (
          <Link href={learnHref(course)} className="mt-2 inline-flex h-12 items-center rounded-2xl bg-brand px-6 font-bold text-white">This course&apos;s pairs come with its lessons: start a lesson</Link>
        )}
      </Card>
    );

  if (phase === "done") {
    const n = stars(mistakes);
    return (
      <Card>
        <p className="font-display text-h3 font-[700] text-fg-2">All matched!</p>
        <div className="flex gap-2" aria-label={`${n} of 3 stars`}>
          {[0, 1, 2].map((k) => (
            <motion.span key={k} initial={reduce ? false : { scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.15 + k * 0.18, type: "spring", stiffness: 260, damping: 14 }}>
              <Star className={cn("size-12", k < n ? "fill-[#ffc83d] text-[#f5a300]" : "text-line")} aria-hidden />
            </motion.span>
          ))}
        </div>
        <p className="font-display text-[clamp(3.5rem,10vw,6rem)] font-[800] leading-none tabular">{clock(sec)}</p>
        {result?.best ? (
          <motion.p className="rounded-full bg-[linear-gradient(90deg,#ffd166,#ff9f0a)] px-4 py-1.5 font-bold text-[#5a2b00]" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: [0.6, 1.15, 1], opacity: 1 }} transition={{ delay: 0.5 }}>
            Fastest yet!{result.prevBest ? ` (was ${clock(result.prevBest)})` : ""}
          </motion.p>
        ) : (
          <p className="font-semibold text-fg-2">Best: {clock(best || sec)}</p>
        )}
        <div className="grid w-full max-w-sm grid-cols-3 gap-2 text-center">
          <Stat label="Pairs" value={String(pairs.length)} />
          <Stat label="Mistakes" value={String(mistakes)} />
          <Stat label="XP" value={`+${result?.xp ?? 0}`} />
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={begin} className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[linear-gradient(145deg,#2f6bff,#1f4fd6)] px-6 font-bold text-white shadow-[0_6px_0_#16389a] active:translate-y-1 active:shadow-[0_3px_0_#16389a]">
            <RotateCcw className="size-4" aria-hidden /> Play again
          </button>
          <Link href="/games" className="inline-flex h-12 items-center rounded-2xl bg-subtle px-6 font-bold">All games</Link>
        </div>
      </Card>
    );
  }

  const tile = (t: Tile, side: "l" | "r") => {
    const done = found.has(t.pair);
    const picked = side === "l" ? pickL === t.id : pickR === t.id;
    const bad = wrong && (side === "l" ? wrong.l === t.id : wrong.r === t.id);
    return (
      <motion.button
        key={`${side}-${t.id}`}
        type="button"
        layout
        disabled={done || Boolean(wrong)}
        onClick={() => (side === "l" ? setPickL((p) => (p === t.id ? null : t.id)) : setPickR((p) => (p === t.id ? null : t.id)))}
        animate={bad ? { x: [0, -8, 8, -5, 5, 0] } : done ? { scale: [1, 1.06, 1] } : undefined}
        transition={{ duration: 0.35 }}
        aria-pressed={picked}
        className={cn(
          "flex min-h-16 items-center gap-2 rounded-2xl border-2 px-4 py-3 text-left font-bold transition-colors",
          done && "border-good bg-good-soft text-good-strong opacity-70",
          !done && bad && "border-bad bg-bad-soft text-bad-strong",
          !done && !bad && picked && "border-[#2f6bff] bg-[#eaf1ff] text-[#16389a] dark:bg-[#2f6bff]/20 dark:text-white",
          !done && !bad && !picked && "border-line bg-elevated hover:border-[#2f6bff]",
        )}
      >
        <span className="min-w-0 flex-1">
          <RichText text={t.text} />
        </span>
        {done ? <Check className="size-5 shrink-0" aria-hidden /> : bad ? <X className="size-5 shrink-0" aria-hidden /> : null}
      </motion.button>
    );
  };

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-3 py-1.5 font-display text-h3 font-[800] tabular" role="timer" aria-label={`${sec} seconds`}>
          <Timer className="size-5" aria-hidden /> {clock(sec)}
        </span>
        <span className="rounded-full bg-subtle px-3 py-1.5 text-small font-bold">
          {found.size} of {pairs.length} matched
        </span>
        <span className={cn("rounded-full px-3 py-1.5 text-small font-bold", mistakes ? "bg-bad-soft text-bad-strong" : "bg-subtle text-fg-2")}>
          {mistakes} {mistakes === 1 ? "mistake" : "mistakes"}
        </span>
      </div>
      <p className="text-small font-semibold text-fg-2">
        Tap a {what.a}, then its {what.b}.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid content-start gap-3">
          <AnimatePresence>{left.map((t) => tile(t, "l"))}</AnimatePresence>
        </div>
        <div className="grid content-start gap-3">
          <AnimatePresence>{right.map((t) => tile(t, "r"))}</AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="glass mx-auto grid w-full max-w-2xl justify-items-center gap-4 rounded-[32px] px-6 py-10 text-center">{children}</div>;
}
function Chip({ icon: Icon, children }: { icon: typeof Timer; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-3 py-1.5">
      <Icon className="size-4" aria-hidden /> {children}
    </span>
  );
}
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-subtle p-3">
      <p className="font-display text-h3 font-[800] tabular">{value}</p>
      <p className="text-caption font-bold text-fg-2">{label}</p>
    </div>
  );
}

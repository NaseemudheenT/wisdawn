"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Flame, Play, RotateCcw, Timer, Trophy, Volume2, Zap } from "lucide-react";
import { useLearner, recordGame } from "@/lib/learner-store";
import { useActiveCourse, learnHref } from "@/lib/active-course";
import { speedQuestions, type SpeedQ } from "@/lib/games";
import { dayKey } from "@/lib/dates";
import { weekStart } from "@/lib/progress";
import { playSfx } from "@/lib/sfx";
import { canSpeak, pickVoice, speak, stopSpeech } from "@/lib/speech";
import { shortCourseForId } from "@/data/short-courses";
import { CourseIcon, RichText } from "@/components/ui/glyph";
import { cn } from "@/lib/cn";

const ROUND = 60;
/** Courses with fewer questions than this play a sprint: each question once, with a bonus for time left. */
const SPRINT_UNDER = 12;
type Phase = "ready" | "count" | "play" | "done";

/**
 * The Speed Round, for every course: sixty seconds of rapid questions from the learner's own course. Three right
 * in a row doubles the points, six triples them; a wrong answer resets the combo and shows the right one for a
 * moment. Keys 1 to 4 answer. The round's XP, answers and best score are saved (recordGame).
 */
export function SpeedRound() {
  const s = useLearner();
  const course = useActiveCourse();
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("ready");
  const [count, setCount] = useState(3);
  const [qs, setQs] = useState<SpeedQ[]>([]);
  const [k, setK] = useState(0);
  const [left, setLeft] = useState(ROUND);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [pop, setPop] = useState<{ id: number; text: string; good: boolean } | null>(null);
  const [result, setResult] = useState<{ xp: number; best: boolean; prevBest: number } | null>(null);
  const [bonus, setBonus] = useState(0);
  const started = useRef(0);
  const popId = useRef(0);
  const rightRef = useRef(0);
  const mult = combo >= 6 ? 3 : combo >= 3 ? 2 : 1;
  const best = s?.games?.best[course.id] ?? 0;
  const chess = course.id === "chess";
  const accent = shortCourseForId(course.id)?.lang ?? "en-GB";
  // listening questions only when this device has a voice for the course's language
  const listen = () => canSpeak() && !!pickVoice(accent);
  const available = useMemo(() => (s && !chess ? speedQuestions(s, course.id).length : 0), [s, chess, course.id]);
  const sprint = available > 0 && available < SPRINT_UNDER;

  const begin = () => {
    if (!s) return;
    setQs(speedQuestions(s, course.id, listen()));
    setK(0);
    setScore(0);
    setCombo(0);
    setCorrect(0);
    setAnswered(0);
    setPicked(null);
    setResult(null);
    setBonus(0);
    rightRef.current = 0;
    setLeft(ROUND);
    setCount(3);
    setPhase("count");
  };

  // 3, 2, 1, go
  useEffect(() => {
    if (phase !== "count") return;
    if (count === 0) {
      const t0 = window.setTimeout(() => {
        started.current = performance.now();
        setPhase("play");
      }, reduce ? 0 : 450);
      return () => window.clearTimeout(t0);
    }
    const t = window.setTimeout(() => setCount((c) => c - 1), reduce ? 150 : 650);
    return () => window.clearTimeout(t);
  }, [phase, count, reduce]);

  // the clock
  useEffect(() => {
    if (phase !== "play") return;
    const t = window.setInterval(() => {
      const l = Math.max(0, ROUND - Math.floor((performance.now() - started.current) / 1000));
      setLeft(l);
      if (l <= 0) setPhase("done");
    }, 200);
    return () => window.clearInterval(t);
  }, [phase]);

  // the end: save the round once
  useEffect(() => {
    if (phase !== "done" || result) return;
    const t = window.setTimeout(() => {
      const r = recordGame({ game: "speed", course: course.id, score: score + bonus, correct, answered, seconds: ROUND - left, week: weekStart(dayKey()) });
      setResult(r);
      playSfx(r.best && score + bonus > 0 ? "levelup" : "complete");
    }, 0);
    return () => window.clearTimeout(t);
  }, [phase, result, course.id, score, bonus, correct, answered, left]);

  const answer = useCallback(
    (i: number) => {
      if (phase !== "play" || picked !== null || !qs.length) return;
      const q = qs[k % qs.length];
      const good = i === q.answer;
      setPicked(i);
      setAnswered((n) => n + 1);
      playSfx(good ? "correct" : "wrong");
      popId.current++;
      if (good) {
        const m = combo + 1 >= 6 ? 3 : combo + 1 >= 3 ? 2 : 1;
        setScore((x) => x + m);
        setCorrect((x) => x + 1);
        rightRef.current += 1;
        setCombo((c) => c + 1);
        setPop({ id: popId.current, text: m > 1 ? `+${m}  x${m}` : "+1", good: true });
      } else {
        setCombo(0);
        setPop({ id: popId.current, text: "Combo lost", good: false });
      }
      window.setTimeout(() => {
        setPicked(null);
        if (sprint && k + 1 >= qs.length) {
          // every question answered: the time left becomes a bonus (a point for every two seconds), scaled by the
          // share answered right, so racing through with guesses earns nothing
          const l = Math.max(0, ROUND - Math.floor((performance.now() - started.current) / 1000));
          setLeft(l);
          setBonus(Math.floor((Math.floor(l / 2) * rightRef.current) / qs.length));
          setPhase("done");
          return;
        }
        setK((x) => x + 1);
      }, good ? 260 : 900);
    },
    [phase, picked, qs, k, combo, sprint],
  );

  // a listening question says its word as it appears; Space says it again
  const current = phase === "play" && qs.length ? qs[k % qs.length] : null;
  const say = useCallback(() => {
    if (current?.audio) speak(current.audio, { accent: current.accent ?? "en-GB", rate: 0.85, label: "Speed Round" });
  }, [current]);
  useEffect(() => {
    if (!current?.audio) return;
    const t = window.setTimeout(say, 120);
    return () => window.clearTimeout(t);
  }, [current, say]);
  useEffect(() => () => stopSpeech(), []);

  useEffect(() => {
    if (phase !== "play") return;
    const on = (e: KeyboardEvent) => {
      if (e.key === " " && current?.audio) {
        e.preventDefault();
        say();
        return;
      }
      const n = "1234".indexOf(e.key);
      if (n >= 0) answer(n);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [phase, answer, current, say]);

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
        <span className="relative grid size-24 place-items-center rounded-[28px] bg-[linear-gradient(145deg,#ff7a3d,#ffb35c)] text-white shadow-[0_18px_40px_-16px_rgb(255_122_61/0.9)]">
          <Zap className="size-12" aria-hidden />
          <span className="absolute -bottom-2 -right-2 grid size-10 place-items-center rounded-2xl bg-white shadow-md">
            <CourseIcon id={course.id} size={22} />
          </span>
        </span>
        <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-[800] leading-tight">Speed Round</h1>
        <p className="max-w-[40ch] font-semibold text-fg-2">
          {sprint
            ? `All ${available} ${course.name} questions against the clock. Finish early for a time bonus. Three right in a row doubles your points. Keys 1 to 4 answer.`
            : `Sixty seconds of ${course.name}. Three right in a row doubles your points, six triples them. Keys 1 to 4 answer.`}
        </p>
        <div className="flex flex-wrap justify-center gap-2 text-small font-bold">
          <Chip icon={Timer}>{sprint ? `${available} questions, 60 seconds` : "60 seconds"}</Chip>
          <Chip icon={Trophy}>Best: {best}</Chip>
          <Chip icon={Flame}>Up to x3 combo</Chip>
        </div>
        {available ? (
          <button type="button" onClick={begin} className="mt-2 inline-flex h-14 items-center gap-2 rounded-2xl bg-[linear-gradient(145deg,#ff7a3d,#f2551c)] px-9 font-display text-[1.2rem] font-[700] text-white shadow-[0_8px_0_#b93a0b] transition-transform active:translate-y-1 active:shadow-[0_4px_0_#b93a0b]">
            <Play className="size-5 fill-current" aria-hidden /> Start
          </button>
        ) : (
          <Link href={learnHref(course)} className="mt-2 inline-flex h-12 items-center rounded-2xl bg-brand px-6 font-bold text-white">This course&apos;s questions come with its lessons: start a lesson</Link>
        )}
      </Card>
    );

  if (phase === "count")
    return (
      <Card>
        <AnimatePresence mode="popLayout">
          <motion.p key={count} className="font-display text-[clamp(5rem,16vw,9rem)] font-[800] leading-none text-[#ff7a3d]" initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}>
            {count === 0 ? "Go!" : count}
          </motion.p>
        </AnimatePresence>
      </Card>
    );

  if (phase === "done")
    return (
      <Card>
        <motion.p className="font-display text-h3 font-[700] text-fg-2" initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{left > 0 ? "Finished!" : "Time!"}</motion.p>
        <motion.p className="font-display text-[clamp(4rem,12vw,7rem)] font-[800] leading-none" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }}>
          {score + bonus}
        </motion.p>
        {bonus > 0 ? <p className="font-bold text-fg-2">{score} points + {bonus} time bonus</p> : null}
        {result?.best && score + bonus > 0 ? (
          <motion.p className="rounded-full bg-[linear-gradient(90deg,#ffd166,#ff9f0a)] px-4 py-1.5 font-bold text-[#5a2b00]" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: [0.6, 1.15, 1], opacity: 1 }} transition={{ delay: 0.3 }}>
            New best score!{result.prevBest ? ` (was ${result.prevBest})` : ""}
          </motion.p>
        ) : (
          <p className="font-semibold text-fg-2">Best: {Math.max(best, score + bonus)}</p>
        )}
        <div className="grid w-full max-w-sm grid-cols-3 gap-2 text-center">
          <Stat label="Right" value={`${correct}/${answered}`} />
          <Stat label="Accuracy" value={answered ? `${Math.round((correct / answered) * 100)}%` : "–"} />
          <Stat label="XP" value={`+${result?.xp ?? 0}`} />
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={begin} className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[linear-gradient(145deg,#ff7a3d,#f2551c)] px-6 font-bold text-white shadow-[0_6px_0_#b93a0b] active:translate-y-1 active:shadow-[0_3px_0_#b93a0b]">
            <RotateCcw className="size-4" aria-hidden /> Play again
          </button>
          <Link href="/games" className="inline-flex h-12 items-center rounded-2xl bg-subtle px-6 font-bold">All games</Link>
        </div>
      </Card>
    );

  const q = qs[k % qs.length];
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-4">
      <div className="flex items-center gap-3">
        <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-subtle" role="timer" aria-label={`${left} seconds left`}>
          <motion.div className={cn("absolute inset-y-0 left-0 rounded-full", left <= 10 ? "bg-bad" : "bg-[linear-gradient(90deg,#ff7a3d,#ffb35c)]")} animate={{ width: `${(left / ROUND) * 100}%` }} transition={{ duration: 0.2, ease: "linear" }} />
        </div>
        <span className={cn("w-10 text-right font-display text-h3 font-[800] tabular", left <= 10 && "text-bad")}>{left}</span>
      </div>
      <div className="flex items-center justify-between">
        <p className="font-display text-h2 font-[800] tabular" aria-live="polite">
          {score}
          {sprint ? <span className="ml-3 align-middle text-small font-bold text-fg-3">Question {Math.min(k + 1, qs.length)} of {qs.length}</span> : null}
        </p>
        <motion.span key={mult} className={cn("inline-flex items-center gap-1 rounded-full px-3 py-1 text-small font-bold", mult > 1 ? "bg-[linear-gradient(90deg,#ff7a3d,#ffb35c)] text-white" : "bg-subtle text-fg-2")} initial={{ scale: 1.4 }} animate={{ scale: 1 }}>
          <Flame className="size-4" aria-hidden /> {combo} in a row{mult > 1 ? ` · x${mult}` : ""}
        </motion.span>
      </div>
      <div className="relative">
        <AnimatePresence mode="popLayout">
          <motion.div key={k} className="glass grid gap-4 rounded-3xl p-5 sm:p-6" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.18 }}>
            <div className="flex items-center gap-3">
              {q.audio ? (
                <button type="button" onClick={say} aria-label="Hear it again (Space)" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(145deg,#3552f0,#62a0ff)] text-white shadow-md active:scale-95">
                  <Volume2 className="size-6" aria-hidden />
                </button>
              ) : null}
              <p className="font-display text-[clamp(1.2rem,3vw,1.6rem)] font-[700] leading-snug"><RichText text={q.q} /></p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.slice(0, 4).map((o, i) => {
                const show = picked !== null;
                const right = i === q.answer;
                return (
                  <motion.button
                    key={i}
                    type="button"
                    onClick={() => answer(i)}
                    disabled={show}
                    animate={show && picked === i && !right ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
                    transition={{ duration: 0.35 }}
                    className={cn(
                      "flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold transition-colors",
                      !show && "border-line bg-elevated hover:border-[#ff7a3d] hover:bg-[#fff4ec] dark:hover:bg-white/5",
                      show && right && "border-good bg-good-soft text-good-strong",
                      show && picked === i && !right && "border-bad bg-bad-soft text-bad-strong",
                      show && !right && picked !== i && "border-line opacity-50",
                    )}
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-subtle text-caption font-black">{i + 1}</span>
                    <span className="min-w-0"><RichText text={o} /></span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
        <AnimatePresence>
          {pop ? (
            <motion.span key={pop.id} className={cn("pointer-events-none absolute -top-3 right-4 rounded-full px-3 py-1 font-display font-[800] shadow-md", pop.good ? "bg-good text-white" : "bg-bad text-white")} initial={{ y: 10, opacity: 0, scale: 0.7 }} animate={{ y: -18, opacity: 1, scale: 1 }} exit={{ y: -40, opacity: 0 }} transition={{ duration: 0.45 }} onAnimationComplete={() => setPop((p) => (p?.id === pop.id ? null : p))}>
              {pop.text}
            </motion.span>
          ) : null}
        </AnimatePresence>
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
    <div className="rounded-2xl bg-subtle px-2 py-3">
      <p className="font-display text-h3 font-[800] tabular">{value}</p>
      <p className="text-caption font-bold text-fg-3">{label}</p>
    </div>
  );
}

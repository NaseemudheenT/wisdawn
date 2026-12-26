"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CalendarCheck, Copy, Play } from "lucide-react";
import { useLearner, recordGame } from "@/lib/learner-store";
import { useActiveCourse, learnHref } from "@/lib/active-course";
import { dailyFive, type SpeedQ } from "@/lib/games";
import { dayKey } from "@/lib/dates";
import { weekStart } from "@/lib/progress";
import { playSfx } from "@/lib/sfx";
import { SITE_URL } from "@/lib/site";
import { useToast } from "@/components/ui/overlays";
import { CourseIcon, RichText } from "@/components/ui/glyph";
import { cn } from "@/lib/cn";

type Phase = "ready" | "play" | "done";

/** Time until the next Daily Five (local midnight), e.g. "5h 12m". */
function untilTomorrow(now: Date) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const m = Math.max(0, Math.round((next.getTime() - now.getTime()) / 60000));
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

/**
 * The Daily Five: five questions from the learner's course, the same for everyone that day, one try. Each answer
 * shows why; the result is a row of five marks to keep or share. A new five arrives at midnight.
 */
export function DailyFive() {
  const s = useLearner();
  const course = useActiveCourse();
  const { toast } = useToast();
  const [now, setNow] = useState<Date | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [qs, setQs] = useState<SpeedQ[]>([]);
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [marks, setMarks] = useState("");
  useEffect(() => {
    const t0 = window.setTimeout(() => setNow(new Date()), 0);
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => {
      window.clearTimeout(t0);
      window.clearInterval(t);
    };
  }, []);

  if (!s || !now) return <div className="h-96 animate-pulse rounded-3xl bg-subtle" aria-busy="true" />;
  const day = dayKey(now);
  const today = s.games?.daily?.[`${day}:${course.id}`];
  const chess = course.id === "chess";
  const count = chess ? 0 : dailyFive(course.id, day).length;
  const dateLabel = now.toLocaleDateString("en-GB", { day: "numeric", month: "long" });

  const begin = () => {
    setQs(dailyFive(course.id, day));
    setK(0);
    setPicked(null);
    setMarks("");
    setPhase("play");
  };
  const choose = (i: number) => {
    if (picked !== null) return;
    const good = i === qs[k].answer;
    setPicked(i);
    setMarks((m) => m + (good ? "1" : "0"));
    playSfx(good ? "correct" : "wrong");
  };
  const next = () => {
    if (k + 1 < qs.length) {
      setK(k + 1);
      setPicked(null);
      return;
    }
    const right = [...marks].filter((c) => c === "1").length;
    recordGame({ game: "daily", course: course.id, score: right, correct: right, answered: qs.length, seconds: 0, week: weekStart(day), marks });
    playSfx(right === qs.length ? "levelup" : "complete");
    setPhase("done");
  };
  const share = async (right: number, of: number, m: string) => {
    const strip = [...m].map((c) => (c === "1" ? "●" : "○")).join("");
    const text = `Wisdawn Daily Five, ${dateLabel}\n${course.name}: ${right}/${of} ${strip}\n${SITE_URL}/games/daily`;
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copied", body: "Your Daily Five is ready to paste.", tone: "ok" });
    } catch {
      toast({ title: "Couldn't copy", body: text, tone: "warn" });
    }
  };

  if (chess)
    return (
      <Card>
        <p className="font-display text-h3 font-[700]">Chess has its own daily puzzle</p>
        <Link href="/chess?tab=play" className="mt-2 inline-flex h-12 items-center rounded-2xl bg-brand px-6 font-bold text-white">Open chess</Link>
      </Card>
    );

  // already played today (or just finished): the result
  if (today && phase !== "play") {
    return (
      <Card>
        <p className="font-semibold text-fg-2">Daily Five, {dateLabel}</p>
        <p className="font-display text-[clamp(3rem,9vw,5rem)] font-[800] leading-none">
          {today.right}
          <span className="text-fg-3">/{today.of}</span>
        </p>
        <div className="flex gap-2" aria-label={`${today.right} of ${today.of} right`}>
          {[...today.marks].map((c, i) => (
            <motion.span key={i} className={cn("size-11 rounded-xl", c === "1" ? "bg-[linear-gradient(145deg,#30d158,#1fa64a)]" : "bg-[linear-gradient(145deg,#ff6b5a,#d93a2b)]")} initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: i * 0.12, type: "spring", stiffness: 260, damping: 15 }} />
          ))}
        </div>
        <p className="font-bold">{today.right === today.of ? "A perfect five!" : today.right >= 3 ? "Nicely done." : "Every miss is a lesson: tomorrow's five is yours."}</p>
        <p className="text-small font-semibold text-fg-2">A new five arrives in {untilTomorrow(now)}.</p>
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => void share(today.right, today.of, today.marks)} className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[linear-gradient(145deg,#1fa64a,#13803a)] px-6 font-bold text-white shadow-[0_6px_0_#0d5c29] active:translate-y-1 active:shadow-[0_3px_0_#0d5c29]">
            <Copy className="size-4" aria-hidden /> Copy my result
          </button>
          <Link href="/games" className="inline-flex h-12 items-center rounded-2xl bg-subtle px-6 font-bold">All games</Link>
        </div>
      </Card>
    );
  }

  if (phase === "ready")
    return (
      <Card>
        <span className="relative grid size-24 place-items-center rounded-[28px] bg-[linear-gradient(145deg,#1fa64a,#3fd0b0)] text-white shadow-[0_18px_40px_-16px_rgb(31_166_74/0.9)]">
          <CalendarCheck className="size-12" aria-hidden />
          <span className="absolute -bottom-2 -right-2 grid size-10 place-items-center rounded-2xl bg-white shadow-md">
            <CourseIcon id={course.id} size={22} />
          </span>
        </span>
        <h1 className="font-display text-[clamp(2rem,5vw,3rem)] font-[800] leading-tight">Daily Five</h1>
        <p className="max-w-[42ch] font-semibold text-fg-2">Five {course.name} questions for {dateLabel}, the same for everyone learning it today. One try, no clock.</p>
        {count >= 5 ? (
          <button type="button" onClick={begin} className="mt-2 inline-flex h-14 items-center gap-2 rounded-2xl bg-[linear-gradient(145deg,#1fa64a,#13803a)] px-9 font-display text-[1.2rem] font-[700] text-white shadow-[0_8px_0_#0d5c29] transition-transform active:translate-y-1 active:shadow-[0_4px_0_#0d5c29]">
            <Play className="size-5 fill-current" aria-hidden /> Start today&apos;s five
          </button>
        ) : (
          <Link href={learnHref(course)} className="mt-2 inline-flex h-12 items-center rounded-2xl bg-brand px-6 font-bold text-white">This course&apos;s questions come with its lessons: start a lesson</Link>
        )}
      </Card>
    );

  const q = qs[k];
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-4">
      <div className="flex items-center justify-center gap-2" aria-label={`Question ${k + 1} of ${qs.length}`}>
        {qs.map((_, i) => (
          <span key={i} className={cn("h-2.5 w-10 rounded-full", i < marks.length ? (marks[i] === "1" ? "bg-good" : "bg-bad") : i === k ? "bg-[#1fa64a]/50" : "bg-subtle")} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={k} className="glass grid gap-4 rounded-3xl p-5 sm:p-6" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.2 }}>
          <p className="text-small font-bold text-fg-3">Question {k + 1} of {qs.length}</p>
          <p className="font-display text-[clamp(1.2rem,3vw,1.6rem)] font-[700] leading-snug">
            <RichText text={q.q} />
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.slice(0, 4).map((o, i) => {
              const show = picked !== null;
              const right = i === q.answer;
              return (
                <motion.button
                  key={i}
                  type="button"
                  onClick={() => choose(i)}
                  disabled={show}
                  animate={show && picked === i && !right ? { x: [0, -8, 8, -5, 5, 0] } : undefined}
                  className={cn(
                    "flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold transition-colors",
                    !show && "border-line bg-elevated hover:border-[#1fa64a]",
                    show && right && "border-good bg-good-soft text-good-strong",
                    show && picked === i && !right && "border-bad bg-bad-soft text-bad-strong",
                    show && !right && picked !== i && "border-line opacity-50",
                  )}
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-subtle text-caption font-black">{i + 1}</span>
                  <span className="min-w-0">
                    <RichText text={o} />
                  </span>
                </motion.button>
              );
            })}
          </div>
          {picked !== null ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className={cn("min-w-0 flex-1 text-small font-semibold", picked === q.answer ? "text-good-strong" : "text-bad-strong")}>
                {picked === q.answer ? "Right. " : `The answer is "${q.options[q.answer]}". `}
                {q.why ? <span className="text-fg-2">{q.why}</span> : null}
              </p>
              <button type="button" onClick={next} autoFocus className="inline-flex h-11 items-center gap-2 rounded-2xl bg-[linear-gradient(145deg,#1fa64a,#13803a)] px-5 font-bold text-white">
                {k + 1 < qs.length ? "Next" : "See my five"} <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="glass mx-auto grid w-full max-w-2xl justify-items-center gap-4 rounded-[32px] px-6 py-10 text-center">{children}</div>;
}

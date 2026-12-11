"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Gauge, Zap } from "lucide-react";
import { units } from "@/data/curriculum";
import { allQuestions, seededShuffle, type Question } from "@/lib/questions";
import { Quiz, type QuizResult } from "./quiz";
import { Finish } from "./finish";
import { claim, logActivity, saveProfile, useLearner } from "@/lib/learner-store";
import { dayKey } from "@/lib/dates";
import { useToast } from "@/components/ui/overlays";
import { confetti } from "@/lib/confetti";
import { cn } from "@/lib/cn";

/** Every challenge ends on the same celebration screen. */
const Result = Finish;

/* Placement test --------------------------------------------------------------- */

/** Adaptive: a right answer moves you on through the units, a wrong one moves you back. 12 questions. */
export function PlacementTest() {
  const s = useLearner();
  const { toast } = useToast();
  const ladder = useMemo(() => units.filter((u) => u.ready).map((u) => u.id), []);
  const byUnit = useMemo(() => {
    const m = new Map<string, Question[]>();
    for (const q of seededShuffle(allQuestions(), `placement-${dayKey()}`)) m.set(q.unitId, [...(m.get(q.unitId) ?? []), q]);
    return m;
  }, []);
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<{ unit: string; r: QuizResult } | null>(null);
  const first = byUnit.get(ladder[4])?.[0];
  const stepOf = (answers: QuizResult["answers"]) => {
    let step = 4;
    answers.forEach((a, i) => (step = Math.min(ladder.length - 1, Math.max(0, step + (a.ok ? (i < 4 ? 2 : 1) : -1)))));
    return step;
  };
  const next = (answers: QuizResult["answers"]) => {
    const used = new Set(answers.map((a) => a.q.id));
    const unit = ladder[stepOf(answers)];
    return (byUnit.get(unit) ?? []).find((q) => !used.has(q.id)) ?? null;
  };
  if (!first) return <p className="text-fg-2">The placement test is loading…</p>;
  if (result) {
    const u = units.find((x) => x.id === result.unit)!;
    return (
      <Result title={`Start at ${u.levelId === "pre-a1" ? "Pre-A1" : u.levelId.toUpperCase()}, Unit ${u.number}`} again={() => { setResult(null); setRun(run + 1); }}>
        <p className="text-fg-2">
          {result.r.correct} of {result.r.total} right. Your estimated starting point is <b className="text-fg">{u.title}</b>. Earlier lessons stay open so you can revise them.
        </p>
        {s?.profile ? (
          <button
            type="button"
            onClick={() => {
              saveProfile({ ...s.profile!, placedUnit: u.id });
              toast({ title: "Your path now starts here", body: `Unit ${u.number}: ${u.title}`, tone: "ok" });
            }}
            className="mx-auto inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-bold text-white shadow-[0_4px_0_rgb(0_0_0/0.2)]"
          >
            <Gauge className="size-5" aria-hidden /> Start my path here
          </button>
        ) : null}
        <Link href="/learn" className="font-bold text-ink hover:underline">
          Go to the path
        </Link>
        <p className="text-caption font-semibold text-fg-3">An estimate from 12 questions, not an official CEFR result.</p>
      </Result>
    );
  }
  return <Quiz key={run} questions={[first]} next={next} maxQuestions={12} onFinish={(r) => setResult({ unit: ladder[Math.max(0, stepOf(r.answers) - 1)], r })} />;
}

/* Lightning round ------------------------------------------------------------------- */

const BEST = "wisdawn-lightning-best";
export function LightningRound() {
  const s = useLearner();
  const { toast } = useToast();
  const [run, setRun] = useState(0);
  const [seed, setSeed] = useState("start");
  const [result, setResult] = useState<QuizResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const ready = s !== null;
  const pool = useMemo(() => {
    const done = new Set(Object.keys(s?.lessons ?? {}));
    const all = allQuestions();
    const mine = all.filter((q) => done.has(q.lessonId));
    return seededShuffle(mine.length >= 20 ? mine : all.filter((q) => q.levelId === "pre-a1"), `${seed}-${run}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new mix for every run
  }, [run, seed, ready]);
  const best = useSyncExternalStore(
    () => () => {},
    () => Number(localStorage.getItem(BEST) ?? 0),
    () => 0,
  );
  if (result) {
    const isBest = result.correct > best;
    return (
      <Result title={`${result.correct} right in 60 seconds`} score={result.total ? (result.correct / result.total) * 100 : 0} stats={[{ label: "Right", value: String(result.correct) }, { label: "Answered", value: String(result.total) }, { label: "Best", value: String(Math.max(best, result.correct)) }]} again={() => { setResult(null); setSeed(String(Math.random())); setRun(run + 1); setPlaying(true); }}>
        <p className="text-fg-2">{isBest ? "A new personal best!" : `Your best is ${best}.`}</p>
      </Result>
    );
  }
  if (!playing)
    return (
      <div className="glass mx-auto grid max-w-xl gap-4 rounded-3xl p-8 text-center">
        <Zap className="mx-auto size-12 text-hl" aria-hidden />
        <p className="font-display text-h1 font-[700]">Lightning round</p>
        <p className="text-fg-2">As many right answers as you can in 60 seconds, from lessons you have done. Keys 1 to 4 make you faster.</p>
        <p className="font-bold">Your best: {best}</p>
        <button type="button" onClick={() => { setSeed(String(Math.random())); setPlaying(true); }} className="mx-auto inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-8 font-bold text-white shadow-[0_4px_0_rgb(0_0_0/0.2)]">
          <Zap className="size-5" aria-hidden /> Go!
        </button>
      </div>
    );
  return (
    <Quiz
      key={run}
      questions={pool}
      maxQuestions={pool.length}
      timeLimit={60}
      feedback={false}
      onFinish={(r) => {
        if (r.correct > best) {
          localStorage.setItem(BEST, String(r.correct));
          confetti({ count: 120 });
        }
        if (logActivity({ key: `lightning-${dayKey()}`, title: "Lightning round", xp: Math.min(20, r.correct), seconds: 60 })) toast({ title: `+${Math.min(20, r.correct)} XP`, body: "Lightning round", tone: "ok" });
        setResult(r);
        setPlaying(false);
      }}
    />
  );
}

/* Mock exam ---------------------------------------------------------------------------------- */

export function MockExam() {
  const { toast } = useToast();
  const [level, setLevel] = useState<"pre-a1" | "a1" | null>(null);
  const [seed, setSeed] = useState("mock");
  const [result, setResult] = useState<QuizResult | null>(null);
  const questions = useMemo(() => {
    if (!level) return [];
    const pool = allQuestions().filter((q) => q.levelId === level);
    // two from every unit, then fill to 30
    const per = new Map<string, Question[]>();
    for (const q of seededShuffle(pool, `mock-${level}-${seed}`)) per.set(q.unitId, [...(per.get(q.unitId) ?? []), q]);
    const picked = Array.from(per.values()).flatMap((l) => l.slice(0, 2));
    const rest = seededShuffle(pool.filter((q) => !picked.includes(q)), "fill");
    return seededShuffle([...picked, ...rest].slice(0, 30), "order");
  }, [level, seed]);
  if (result) {
    const byUnit = new Map<string, { ok: number; n: number }>();
    result.answers.forEach((a) => {
      const u = byUnit.get(a.q.unitTitle) ?? { ok: 0, n: 0 };
      byUnit.set(a.q.unitTitle, { ok: u.ok + (a.ok ? 1 : 0), n: u.n + 1 });
    });
    const pct = Math.round((result.correct / Math.max(1, result.total)) * 100);
    return (
      <Result title={pct >= 70 ? "You passed the mock exam" : "Not yet: keep practising"} score={pct} stats={[{ label: "Right", value: `${result.correct}/${result.total}` }, { label: "Time", value: `${Math.floor(result.seconds / 60)}:${String(result.seconds % 60).padStart(2, "0")}` }, { label: "Pass mark", value: "70%" }]} again={() => { setResult(null); setLevel(null); }}>
        <p className="text-fg-2">
          {result.correct} of {result.total} in {Math.floor(result.seconds / 60)} min {result.seconds % 60} s. The pass mark is 70%.
        </p>
        <ul className="grid gap-1.5 text-left">
          {Array.from(byUnit.entries()).map(([u, v]) => (
            <li key={u} className="flex items-center gap-3 text-small font-semibold">
              <span className="min-w-0 flex-1 truncate">{u}</span>
              <span className="h-2 w-28 overflow-hidden rounded-full bg-muted">
                <span className={cn("block h-full rounded-full", v.ok / v.n >= 0.7 ? "bg-ok-strong" : "bg-warn")} style={{ width: `${(v.ok / v.n) * 100}%` }} />
              </span>
              <span className="w-10 text-right tabular">
                {v.ok}/{v.n}
              </span>
            </li>
          ))}
        </ul>
      </Result>
    );
  }
  if (!level)
    return (
      <div className="glass mx-auto grid max-w-xl gap-4 rounded-3xl p-8 text-center">
        <p className="font-display text-h1 font-[700]">Mock exam</p>
        <p className="text-fg-2">30 questions across a whole level in 20 minutes, like a real exam. You see your results by unit at the end.</p>
        <div className="flex flex-wrap justify-center gap-3">
          {(["pre-a1", "a1"] as const).map((l) => (
            <button key={l} type="button" onClick={() => { setSeed(String(Math.random())); setLevel(l); }} className="inline-flex h-12 items-center rounded-xl bg-brand px-6 font-bold text-white shadow-[0_4px_0_rgb(0_0_0/0.2)]">
              {l === "pre-a1" ? "Pre-A1 exam" : "A1 exam"}
            </button>
          ))}
        </div>
      </div>
    );
  return (
    <Quiz
      questions={questions}
      timeLimit={20 * 60}
      feedback={false}
      onFinish={(r) => {
        if (logActivity({ key: `mock-${level}-${dayKey()}`, title: `Mock exam (${level === "a1" ? "A1" : "Pre-A1"})`, xp: 20, seconds: r.seconds })) toast({ title: "+20 XP", body: "Mock exam finished", tone: "ok" });
        setResult(r);
      }}
    />
  );
}

/* Daily challenge -------------------------------------------------------------------------- */

export function DailyChallenge() {
  const s = useLearner();
  const { toast } = useToast();
  const today = dayKey();
  const [result, setResult] = useState<QuizResult | null>(null);
  const ready = s !== null;
  const questions = useMemo(() => {
    const done = new Set(Object.keys(s?.lessons ?? {}));
    const all = allQuestions();
    const mine = all.filter((q) => done.has(q.lessonId));
    return seededShuffle(mine.length >= 10 ? mine : all.filter((q) => q.levelId === "pre-a1"), `daily-${today}`).slice(0, 10);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the same ten all day
  }, [today, ready]);
  const claimed = s?.claimed.includes(`daily:${today}`);
  if (claimed && !result)
    return (
      <Result title="Today's challenge is done">
        <p className="text-fg-2">Come back tomorrow for a new one. Meanwhile, try the lightning round.</p>
        <Link href="/tools/lightning" className="font-bold text-ink hover:underline">
          Lightning round
        </Link>
      </Result>
    );
  if (result)
    return (
      <Result title={`${result.correct} out of 10 today`} score={result.correct * 10} stats={[{ label: "Right", value: `${result.correct}/10` }, { label: "XP", value: "+20" }, { label: "Credits", value: "+25" }]}>
        <p className="text-fg-2">{result.correct >= 8 ? "Brilliant! +25 credits and 20 XP." : "+25 credits and 20 XP for finishing. Tomorrow brings a new challenge."}</p>
      </Result>
    );
  return (
    <Quiz
      questions={questions}
      onFinish={(r) => {
        claim(`daily:${today}`, 25);
        logActivity({ key: `daily-${today}`, title: "Daily challenge", xp: 20, seconds: r.seconds });
        toast({ title: "+25 credits, +20 XP", body: "Daily challenge complete", tone: "ok" });
        confetti({ count: 100, shape: "coin", colors: ["#ffc43a", "#ffd86b", "#f5a40c", "#3552f0"] });
        setResult(r);
      }}
    />
  );
}

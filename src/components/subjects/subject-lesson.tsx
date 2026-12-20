"use client";

import { SITE_URL } from "@/lib/site";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clearActivity, setActivity } from "@/lib/live-activity";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, BookOpen, Check, FlaskConical, Globe2, Volume2, Zap } from "lucide-react";
import { ChallengeRound, type ChallengeResult } from "./challenge";
import { allSubjectLessons, subjectLessonKey } from "@/data/subjects";
import { logActivity, useLearner } from "@/lib/learner-store";
import { recordEvidence } from "@/lib/learning-engine";
import { speak } from "@/lib/speech";
import { playSfx } from "@/lib/sfx";
import { Lab } from "./labs";
import { cn } from "@/lib/cn";
import { Glyph } from "@/components/ui/glyph";

const STEPS = [
  { id: "learn", label: "Learn", icon: BookOpen },
  { id: "lab", label: "Try it", icon: FlaskConical },
  { id: "check", label: "Challenge", icon: Zap },
  { id: "world", label: "Real world", icon: Globe2 },
] as const;

/**
 * A subject lesson in four steps, like a good teacher runs a class: learn the idea with real examples,
 * try it yourself in the lab, check your understanding (each answer explained), then see where it is used in
 * real life. Finishing it earns XP once and feeds the learning brain.
 */
export function SubjectLessonView({ subjectId, lessonId }: { subjectId: string; lessonId: string }) {
  const found = allSubjectLessons().find((x) => x.subject.id === subjectId && x.lesson.id === lessonId)!;
  const { subject, lesson } = found;
  const steps = STEPS.filter((s) => s.id !== "lab" || lesson.lab);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<ChallengeResult | null>(null);
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = performance.now();
  }, []);
  const s = useLearner();
  const finished = Boolean(s?.claimed.includes(`act:${subjectLessonKey(lesson.id)}`));
  const [justDone, setJustDone] = useState(false);
  const id = steps[step].id;
  useEffect(() => {
    if (justDone) {
      clearActivity("lesson");
      return;
    }
    setActivity({ id: "lesson", icon: subject.icon, title: lesson.title, detail: `${steps[step].label} · ${step + 1} of ${steps.length}`, progress: step / steps.length, href: `/subjects/${subject.id}/${lesson.id}`, priority: 2 });
  }, [step, steps, justDone, lesson.title, lesson.id, subject.icon, subject.id]);
  useEffect(() => () => clearActivity("lesson"), []);
  const allAnswered = result !== null;

  const answer = (i: number, ok: boolean) => {
    recordEvidence({ itemId: `${lesson.id}-q${i}`, lessonId: lesson.id, skill: "reading", correct: ok, firstTry: true, hints: 0, seconds: 0, mistake: ok ? undefined : "meaning" });
  };
  const challengeDone = (r: ChallengeResult) => {
    setResult(r);
    // Stars earn bonus XP once per lesson.
    if (r.stars) logActivity({ key: `${subjectLessonKey(lesson.id)}-challenge`, title: `${subject.name}: ${lesson.title} challenge`, xp: r.stars * 5, seconds: 0 });
  };
  /** `at` is the click's own timestamp, on the same clock as performance.now(). */
  const finish = (at: number) => {
    const done = logActivity({ key: subjectLessonKey(lesson.id), title: `${subject.name}: ${lesson.title}`, xp: 20, seconds: Math.max(1, Math.round((at - startedAt.current) / 1000)) });
    if (done) playSfx("complete");
    setJustDone(true);
  };

  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <div className="flex items-center gap-3">
        <Link href={`/subjects/${subject.id}`} aria-label={`Back to ${subject.name}`} className="grid size-10 place-items-center rounded-full glass">
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-caption font-bold text-ink">
            <Glyph e={subject.icon} size={16} /> {subject.name}
          </p>
          <h1 className="truncate font-display text-h2 font-[700]">{lesson.title}</h1>
        </div>
      </div>

      {/* The four steps */}
      <ol className="glass no-card-in grid grid-cols-4 gap-1 rounded-full p-1" aria-label="Lesson steps">
        {steps.map((st, i) => (
          <li key={st.id}>
            <button
              type="button"
              onClick={() => setStep(i)}
              aria-current={i === step ? "step" : undefined}
              className={cn("relative flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-small font-bold transition-colors", i === step ? "text-white" : i < step ? "text-ink" : "text-fg-2")}
            >
              {i === step ? <motion.span layoutId="subj-step" className="absolute inset-0 rounded-full bg-brand" transition={{ type: "spring", stiffness: 400, damping: 34 }} /> : null}
              <st.icon className="relative size-4" aria-hidden />
              <span className="relative hidden sm:inline">{st.label}</span>
            </button>
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait">
        <motion.section key={id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }} className="glass rounded-xl p-5 sm:p-6">
          {id === "learn" ? (
            <div className="grid gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-h3 font-[650]">The idea</h2>
                <button type="button" onClick={() => speak(lesson.learn.join(" "), { label: lesson.title })} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-subtle px-3 text-small font-bold">
                  <Volume2 className="size-4" aria-hidden /> Listen
                </button>
              </div>
              {lesson.learn.map((p, i) => (
                <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i }} className="text-lead leading-relaxed">
                  {p}
                </motion.p>
              ))}
              <div className="grid gap-2 rounded-xl bg-ink-soft p-4">
                <p className="text-small font-bold text-ink">In real life</p>
                {lesson.examples.map((e) => (
                  <p key={e} className="font-semibold">
                    {e}
                  </p>
                ))}
              </div>
            </div>
          ) : id === "lab" && lesson.lab ? (
            <div className="grid gap-4">
              <h2 className="font-display text-h3 font-[650]">Try it yourself</h2>
              <p className="text-small font-semibold text-fg-2">Change the numbers and watch what happens. There are no wrong moves in the lab.</p>
              <Lab id={lesson.lab} />
            </div>
          ) : id === "check" ? (
            <div className="grid gap-4">
              <div>
                <h2 className="font-display text-h3 font-[650]">Challenge round</h2>
                <p className="text-small font-semibold text-fg-2">{lesson.check.length} questions, 20 seconds each and three lives. Answers in a row build a combo; three stars for a perfect round. Press 1, 2 or 3 to answer.</p>
              </div>
              <ChallengeRound questions={lesson.check} onAnswer={answer} onDone={challengeDone} share={{ lesson: lesson.title, subject: subject.name, url: `${SITE_URL}/subjects/${subject.id}/${lesson.id}` }} />
            </div>
          ) : (
            <div className="grid gap-4">
              <h2 className="font-display text-h3 font-[650]">Where you will meet it</h2>
              <p className="text-lead leading-relaxed">{lesson.realWorld}</p>
              <p className="text-small font-semibold text-fg-2">
                The {subject.name} page has live news and new research from around the world, so what you learn stays up to date.
              </p>
              {finished || justDone ? (
                <p className="inline-flex items-center gap-2 font-display text-h3 font-[700] text-ok">
                  <Check className="size-6" strokeWidth={3} aria-hidden /> Lesson complete
                </p>
              ) : (
                <button type="button" onClick={(e) => finish(e.timeStamp)} className="h-12 rounded-xl bg-brand px-6 font-display font-[700] text-white glow">
                  Finish the lesson · +20 XP
                </button>
              )}
            </div>
          )}
        </motion.section>
      </AnimatePresence>

      <div className="flex justify-between gap-3">
        <button type="button" disabled={step === 0} onClick={() => setStep((x) => x - 1)} className="inline-flex h-12 items-center gap-2 rounded-xl px-4 font-bold disabled:opacity-40">
          <ArrowLeft className="size-4" aria-hidden /> Back
        </button>
        {step < steps.length - 1 ? (
          <button type="button" onClick={() => setStep((x) => x + 1)} disabled={id === "check" && !allAnswered} className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-bold text-white disabled:opacity-50">
            Next: {steps[step + 1].label} <ArrowRight className="size-4" aria-hidden />
          </button>
        ) : (
          <Link href={`/subjects/${subject.id}`} className="inline-flex h-12 items-center gap-2 rounded-xl bg-subtle px-6 font-bold">
            Back to {subject.name}
          </Link>
        )}
      </div>
    </div>
  );
}

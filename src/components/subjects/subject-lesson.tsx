"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clearActivity, setActivity } from "@/lib/live-activity";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, BookOpen, Check, FlaskConical, Globe2, HelpCircle, Volume2, X } from "lucide-react";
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
  { id: "check", label: "Check", icon: HelpCircle },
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
  const [answers, setAnswers] = useState<Record<number, number>>({});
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
  const allAnswered = lesson.check.every((_, i) => answers[i] !== undefined);
  const right = lesson.check.filter((q, i) => answers[i] === q.answer).length;

  const answer = (i: number, k: number) => {
    if (answers[i] !== undefined) return;
    setAnswers((a) => ({ ...a, [i]: k }));
    const ok = lesson.check[i].answer === k;
    playSfx(ok ? "correct" : "wrong");
    recordEvidence({ itemId: `${lesson.id}-q${i}`, lessonId: lesson.id, skill: "reading", correct: ok, firstTry: true, hints: 0, seconds: 0, mistake: ok ? undefined : "meaning" });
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
            <div className="grid gap-5">
              <h2 className="font-display text-h3 font-[650]">Check your understanding</h2>
              {lesson.check.map((q, i) => (
                <div key={q.q} className="grid gap-2">
                  <p className="font-bold">
                    {i + 1}. {q.q}
                  </p>
                  <div className="grid gap-2">
                    {q.options.map((o, k) => {
                      const picked = answers[i] === k;
                      const shown = answers[i] !== undefined;
                      return (
                        <button
                          key={o}
                          type="button"
                          onClick={() => answer(i, k)}
                          disabled={shown}
                          className={cn(
                            "flex items-center gap-2 rounded-xl border-2 px-4 py-3 text-left font-semibold transition-colors",
                            !shown && "border-line hover:border-line-strong",
                            shown && k === q.answer && "border-ok bg-ok/12",
                            shown && picked && k !== q.answer && "border-bad bg-bad/12",
                            shown && !picked && k !== q.answer && "border-line opacity-60",
                          )}
                        >
                          <span className="flex-1">{o}</span>
                          {shown && k === q.answer ? <Check className="size-5 text-ok" aria-label="Right answer" /> : null}
                          {shown && picked && k !== q.answer ? <X className="size-5 text-bad" aria-label="Your answer" /> : null}
                        </button>
                      );
                    })}
                  </div>
                  {answers[i] !== undefined ? (
                    <p className="rounded-xl bg-subtle px-3 py-2 text-small">
                      <span className="font-bold">{answers[i] === q.answer ? "Right. " : "Not quite. "}</span>
                      {q.why}
                    </p>
                  ) : null}
                </div>
              ))}
              {allAnswered ? (
                <p className="font-display text-h3 font-[700]">
                  {right} of {lesson.check.length} right
                </p>
              ) : null}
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

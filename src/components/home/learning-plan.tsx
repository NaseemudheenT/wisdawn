"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check, Lightbulb, Lock, MapPin, Sparkles, Trophy } from "lucide-react";
import { cn } from "@/lib/cn";
import type { LearnerState } from "@/lib/learner-store";
import { buildPlan, readChessDone, schedule, type PlanCourseId } from "@/lib/learning-plan";
import { FOUNDATIONS } from "@/data/course-foundations";
import { ProgressBar } from "@/components/ui/primitives";
import { myCourseIds } from "@/lib/my-courses";
import { subjectById, subjectLessonKey } from "@/data/subjects";
import { CourseIcon } from "@/components/ui/glyph";

const ORDER: PlanCourseId[] = ["english", "fr", "es", "chess", "code"];
/** Course ids in the plan use short keys; the learner's chosen courses use full ids. */
export const PLAN_ID: Record<string, PlanCourseId> = { english: "english", french: "fr", spanish: "es", chess: "chess", coding: "code" };
const PLAN_KEY = "wisdawn-plan-course";

function readChoice(): PlanCourseId {
  try {
    const v = localStorage.getItem(PLAN_KEY) as PlanCourseId | null;
    return v && ORDER.includes(v) ? v : "english";
  } catch {
    return "english";
  }
}

/**
 * The learning plan on Home: pick a course and see what you are learning now (and why it matters),
 * the lessons laid out over the coming days at your own pace, and the ladder of units that builds
 * your foundation. It moves on by itself as lessons are finished, so it is new every day.
 */
export function LearningPlan({ s, courseId }: { s: LearnerState; courseId?: string }) {
  // Only the learner's own courses, the active course first (the Duolingo way).
  const mine = myCourseIds(s.profile).map((c) => PLAN_ID[c]).filter(Boolean);
  const [picked, setId] = useState<PlanCourseId>(() => {
    if (courseId && PLAN_ID[courseId]) return PLAN_ID[courseId];
    const saved = readChoice();
    return mine.includes(saved) ? saved : (mine[0] ?? "english");
  });
  // On Home the plan belongs to the active course alone; switching course happens in the course switcher.
  const locked = Boolean(courseId && PLAN_ID[courseId]);
  const id = locked ? PLAN_ID[courseId!] : mine.includes(picked) ? picked : (mine[0] ?? "english");
  const plan = useMemo(() => buildPlan(id, s, id === "chess" ? readChessDone() : []), [id, s]);
  const days = useMemo(() => schedule(plan.steps, s.profile?.dailyMinutes ?? 10, new Date()), [plan, s.profile?.dailyMinutes]);
  const f = FOUNDATIONS[id];
  const now = plan.steps.find((x) => x.current) ?? plan.steps[0] ?? null;
  const pick = (c: PlanCourseId) => {
    setId(c);
    try {
      localStorage.setItem(PLAN_KEY, c);
    } catch {}
  };

  return (
    <section aria-labelledby="plan-title" className="glass overflow-hidden rounded-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
        <div className="min-w-0">
          <h2 id="plan-title" className="font-display text-h2 font-[700]">
            {locked ? `Your ${FOUNDATIONS[id].name} plan` : "Your learning plan"}
          </h2>
          <p className="text-small font-semibold text-fg-2">What you are learning, what comes next and why it matters.</p>
        </div>
        {locked ? null : (
        <div role="tablist" aria-label="Course" className="-mx-1 flex max-w-full gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-none">
          {ORDER.filter((c) => mine.includes(c)).map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={id === c}
              onClick={() => pick(c)}
              className={cn(
                "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-small font-bold transition-colors",
                id === c ? "bg-brand text-white glow" : "bg-subtle text-fg-2 hover:text-fg",
              )}
            >
              <CourseIcon id={c} size={16} />
              {FOUNDATIONS[c].name}
            </button>
          ))}
        </div>
        )}
      </div>

      <p className="mx-5 mt-3 rounded-lg bg-subtle px-3.5 py-2.5 text-small">
        <span className="font-bold">Your foundation: </span>
        <span className="text-fg-2">{f.ladder}. </span>
        <span className="text-fg-2">{f.promise}</span>
      </p>

      <div className="grid gap-4 p-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* Now learning */}
        <div className="flex min-w-0 flex-col gap-3">
          {plan.unit ? (
            <div>
              <p className="text-caption font-bold uppercase tracking-wide text-fg-3">Now learning</p>
              <p className="font-display text-h3 font-[700]">
                {id === "chess" ? `Stage ${plan.unit.number}` : `Unit ${plan.unit.number}`}: {plan.unit.title}
              </p>
              {plan.unit.summary ? <p className="mt-0.5 text-small text-fg-2">{plan.unit.summary}</p> : null}
              <ProgressBar value={plan.unit.progress} size="sm" className="mt-2" label={`${plan.unit.title} progress`} />
              {plan.covers.length ? (
                <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="This unit covers">
                  {plan.covers.slice(0, 5).map((c) => (
                    <li key={c} className="rounded-full bg-subtle px-2.5 py-1 text-caption font-semibold text-fg-2">
                      {c}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : (
            <p className="font-display text-h3 font-[700]">{plan.doneCount >= plan.total ? "Course complete. Brilliant!" : "Ready when you are"}</p>
          )}

          {now ? (
            <div className="rounded-xl border border-line bg-elevated/60 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-caption font-bold text-fg-3">{plan.started ? "Next lesson" : "First lesson"} · {now.minutes} min</p>
                  <p className="font-display text-h3 font-[700] leading-tight">{now.title}</p>
                </div>
                <Link
                  href={now.href}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-brand px-4 font-bold text-white glow"
                >
                  {plan.started ? "Continue" : "Start"} <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
              <dl className="mt-3 grid gap-2 text-small">
                {now.learn ? (
                  <div className="flex gap-2.5">
                    <dt className="mt-0.5 shrink-0"><Sparkles className="size-4 text-ink" aria-label="You will learn" /></dt>
                    <dd className="min-w-0"><span className="font-bold">You will learn: </span>{now.learn}</dd>
                  </div>
                ) : null}
                {now.why ? (
                  <div className="flex gap-2.5">
                    <dt className="mt-0.5 shrink-0"><Lightbulb className="size-4 text-[#d99a00]" aria-label="Why it matters" /></dt>
                    <dd className="min-w-0"><span className="font-bold">Why it matters: </span>{now.why}</dd>
                  </div>
                ) : null}
                {now.where ? (
                  <div className="flex gap-2.5">
                    <dt className="mt-0.5 shrink-0"><MapPin className="size-4 text-ok" aria-label="Where you will use it" /></dt>
                    <dd className="min-w-0"><span className="font-bold">Where you will use it: </span>{now.where}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
          ) : null}
        </div>

        {/* The days ahead */}
        <div className="min-w-0">
          <p className="text-caption font-bold uppercase tracking-wide text-fg-3">Your schedule</p>
          {days.length ? (
            <ol className="mt-1.5 grid gap-2.5">
              {days.map((d) => (
                <li key={d.label}>
                  <p className="text-small font-bold">{d.label}</p>
                  <ul className="mt-1 grid gap-1">
                    {d.steps.map((st) => (
                      <li key={st.id}>
                        <Link
                          href={st.href}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-subtle",
                            st.current && "bg-subtle",
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-7 shrink-0 place-items-center rounded-full",
                              st.current ? "bg-brand text-white" : st.exam ? "bg-[rgb(255_196_58/0.25)] text-[#b07800]" : "bg-muted text-fg-3",
                            )}
                            aria-hidden
                          >
                            {st.exam ? <Trophy className="size-3.5" /> : st.current ? <ArrowRight className="size-3.5" /> : <Lock className="size-3" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-small font-bold">{st.title}</span>
                            {st.why ? <span className="block truncate text-caption text-fg-2">{st.why}</span> : st.learn ? <span className="block truncate text-caption text-fg-2">{st.learn}</span> : null}
                          </span>
                          <span className="shrink-0 text-caption font-bold text-fg-3 tabular">{st.minutes} min</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-small text-fg-2">Nothing left to schedule here. New lessons will appear as the course grows.</p>
          )}
          <p className="mt-2 text-caption text-fg-3">Planned for {s.profile?.dailyMinutes ?? 10} minutes a day. Change it in Settings.</p>
        </div>
      </div>

      {/* The ladder of units */}
      {plan.units.length ? (
        <div className="border-t border-line px-5 py-4">
          <p className="text-caption font-bold uppercase tracking-wide text-fg-3">
            {plan.doneCount} of {plan.total} lessons done · how your foundation is built
          </p>
          <ol tabIndex={0} aria-label="Units of your foundation, scroll sideways for more" className="mt-2 flex gap-2 overflow-x-auto rounded-lg pb-1 scrollbar-none">
            {plan.units.map((u) => (
              <li
                key={u.key}
                title={u.milestone ?? u.summary}
                className={cn(
                  "flex w-[168px] shrink-0 flex-col gap-1 rounded-lg border p-2.5",
                  u.status === "current" ? "border-ink bg-subtle" : "border-line",
                  u.status === "locked" && "opacity-70",
                )}
              >
                <span className="flex items-center gap-1.5 text-caption font-bold text-fg-3">
                  <span
                    className={cn(
                      "grid size-5 place-items-center rounded-full text-[10px] text-white",
                      u.status === "done" ? "bg-ok" : u.status === "current" ? "bg-brand" : "bg-fg-3",
                    )}
                    aria-hidden
                  >
                    {u.status === "done" ? <Check className="size-3" /> : u.number}
                  </span>
                  {u.status === "done" ? "Done" : u.status === "current" ? "Now" : "Coming up"}
                </span>
                <span className="line-clamp-2 text-small font-bold leading-snug">{u.title}</span>
                <ProgressBar value={u.progress} size="sm" label={`${u.title} progress`} />
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </section>
  );
}

/** The plan for a real-life course: its units, what each lesson teaches, what's next, and the project. */
export function SubjectPlan({ s, courseId }: { s: LearnerState; courseId: string }) {
  const sub = subjectById(courseId);
  if (!sub) return null;
  const isDone = (lid: string) => s.claimed.includes(`act:${subjectLessonKey(lid)}`);
  return (
    <section aria-labelledby="plan-title" className="glass overflow-hidden rounded-xl p-5">
      <h2 id="plan-title" className="font-display text-h2 font-[700]">
        Your {sub.name} plan
      </h2>
      <p className="text-small font-semibold text-fg-2">{sub.tagline}</p>
      {sub.units.map((u) => {
        const next = u.lessons.find((l) => !isDone(l.id));
        return (
          <div key={u.id} className="mt-4 grid gap-2">
            <p className="text-caption font-bold uppercase tracking-[0.12em] text-fg-3">{u.title}</p>
            <ol className="grid gap-1.5">
              {u.lessons.map((l, i) => (
                <li key={l.id}>
                  <Link href={`/subjects/${sub.id}/${l.id}`} className={cn("flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-subtle", next?.id === l.id && "bg-ink-soft")}>
                    <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-small font-bold", isDone(l.id) ? "bg-ok text-white" : "bg-subtle")}>{isDone(l.id) ? "✓" : i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{l.title}</span>
                      <span className="block truncate text-small text-fg-2">{l.lab ? "Includes a hands-on lab" : "Learn, try, use it in real life"}</span>
                    </span>
                    {next?.id === l.id ? <span className="text-small font-bold text-ink">Next</span> : null}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        );
      })}
      {sub.units.map((u) => (
        <div key={`${u.id}-project`} className="mt-4 rounded-2xl bg-subtle p-4">
          <p className="font-bold">Project: {u.project.title}</p>
          <p className="text-small text-fg-2">{u.project.brief}</p>
        </div>
      ))}
    </section>
  );
}

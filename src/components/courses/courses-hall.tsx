"use client";

import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";
import { courses, type CourseKind } from "@/lib/courses";
import { learnHref, switchCourse, useActiveCourse } from "@/lib/active-course";
import { addCourse, myCourseIds } from "@/lib/my-courses";
import { useLearner } from "@/lib/learner-store";
import { subjects } from "@/data/subjects";
import { cn } from "@/lib/cn";
import { CourseIcon } from "@/components/ui/glyph";

const GROUPS: { kind: CourseKind; title: string; line: string }[] = [
  { kind: "language", title: "Languages", line: "Speak with people, in the countries where they live." },
  { kind: "life", title: "Life and work", line: "Money, business, technology and how society works: practised on real situations." },
  { kind: "science", title: "Science and our world", line: "Space, the oceans, the body and the planet, with labs and 3D worlds to explore." },
  { kind: "mind", title: "Mind and strategy", line: "Think clearly and play well." },
];

/**
 * Every Wisdawn course in one place. Choosing a course makes it the active course: the background moves to its
 * country (or its world), and Home, Learn, Practice and the Dynamic Island follow it.
 */
export function CoursesHall() {
  const s = useLearner();
  const active = useActiveCourse();
  const mine = myCourseIds(s?.profile);
  const lessonsDone = (id: string) => {
    const sub = subjects.find((x) => x.id === id);
    if (!sub || !s) return null;
    const all = sub.units.flatMap((u) => u.lessons);
    return { done: all.filter((l) => s.claimed.includes(`act:subject-${l.id}`)).length, total: all.length };
  };
  return (
    <div className="grid gap-8">
      <section className="glass rounded-3xl p-6 sm:p-8">
        <p className="text-small font-bold text-ink">Courses</p>
        <h1 className="font-display text-h1 font-[750]">What do you want to get good at?</h1>
        <p className="mt-1 max-w-[62ch] text-lead font-semibold text-fg-2">
          Every course is practical: you learn an idea, try it in a hands-on lab or a real situation, and use it in your own life. Certificates
          come automatically as you finish.
        </p>
      </section>
      {GROUPS.map((g) => {
        const list = courses.filter((c) => c.live && c.kind === g.kind);
        if (!list.length) return null;
        return (
          <section key={g.kind} className="grid gap-3">
            <div>
              <h2 className="font-display text-h2 font-[700]">{g.title}</h2>
              <p className="text-small font-semibold text-fg-2">{g.line}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((c) => {
                const isMine = mine.includes(c.id);
                const isActive = active.id === c.id;
                const prog = lessonsDone(c.id);
                return (
                  <li key={c.id} className={cn("glass flex flex-col gap-3 rounded-3xl p-5", isActive && "ring-2 ring-ink")}>
                    <div className="flex items-start gap-3">
                      <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-ink-soft text-[30px]" aria-hidden>
                        <CourseIcon id={c.id} size={26} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-h3 font-[700] leading-tight">{c.name}</p>
                        <p className="text-small font-semibold text-fg-2">{c.note}</p>
                        <p className="mt-0.5 text-caption font-bold text-fg-3">{c.world ? `World: ${c.country}` : `Places: ${c.country}`}</p>
                      </div>
                    </div>
                    {prog && prog.done ? (
                      <div className="h-1.5 overflow-hidden rounded-full bg-subtle" role="progressbar" aria-valuenow={prog.done} aria-valuemax={prog.total} aria-label={`${c.name} progress`}>
                        <div className="h-full rounded-full bg-brand" style={{ width: `${(prog.done / prog.total) * 100}%` }} />
                      </div>
                    ) : null}
                    <div className="mt-auto flex gap-2">
                      {isActive ? (
                        <Link href={learnHref(c)} className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand font-bold text-white">
                          Continue <ArrowRight className="size-4" aria-hidden />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (!isMine) addCourse(c.id);
                            switchCourse(c.id, learnHref(c));
                          }}
                          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand font-bold text-white"
                        >
                          {isMine ? "Switch to this course" : "Start this course"}
                        </button>
                      )}
                      {isMine ? (
                        <span className="inline-flex h-11 items-center gap-1 rounded-xl bg-subtle px-3 text-small font-bold" title="In your courses">
                          <Check className="size-4" aria-hidden /> Yours
                        </span>
                      ) : (
                        <button type="button" onClick={() => addCourse(c.id)} className="inline-flex h-11 items-center gap-1 rounded-xl bg-subtle px-3 text-small font-bold">
                          <Plus className="size-4" aria-hidden /> Add
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

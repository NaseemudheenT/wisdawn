"use client";

import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";
import { courses, KIND_INFO, type CourseKind } from "@/lib/courses";
import { useState } from "react";
import { Search } from "lucide-react";
import { learnHref, switchCourse, useActiveCourse } from "@/lib/active-course";
import { addCourse, myCourseIds } from "@/lib/my-courses";
import { useLearner } from "@/lib/learner-store";
import { subjects } from "@/data/subjects";
import { cn } from "@/lib/cn";
import { CourseIcon } from "@/components/ui/glyph";

const GROUPS = KIND_INFO;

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
  const [cat, setCat] = useState<CourseKind | "all">("all");
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const live = courses.filter((c) => c.live);
  return (
    <div className="grid gap-8">
      <section className="glass rounded-3xl p-6 sm:p-8">
        <h1 className="font-display text-h1 font-[750]">What do you want to get good at?</h1>
        <p className="mt-1 max-w-[62ch] text-lead font-semibold text-fg-2">
          {live.length} courses. Each one teaches by doing: a short idea, a challenge round, a hands-on lab or real situation, and a project. Certificates come automatically as you finish.
        </p>
        <label className="relative mt-5 block max-w-md">
          <span className="sr-only">Find a course</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-fg-3" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value.slice(0, 60))} placeholder="Find a course" className="h-11 w-full rounded-full bg-subtle pl-11 pr-4 font-semibold outline-none focus:ring-2 focus:ring-ink/40" />
        </label>
        <div role="tablist" aria-label="Categories" className="-mx-1 mt-4 flex gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-none">
          {[{ kind: "all" as const, title: "All" }, ...GROUPS].filter((g) => g.kind === "all" || live.some((c) => c.kind === g.kind)).map((g) => (
            <button key={g.kind} type="button" role="tab" aria-selected={cat === g.kind} onClick={() => setCat(g.kind)} className={cn("h-10 shrink-0 rounded-full px-4 text-small font-bold transition-colors", cat === g.kind ? "bg-[#1f2fa8] text-white" : "bg-subtle text-fg-2 hover:text-fg")}>
              {g.title}
            </button>
          ))}
        </div>
      </section>
      {GROUPS.filter((g) => cat === "all" || g.kind === cat).map((g) => {
        const list = live.filter((c) => c.kind === g.kind && (!needle || `${c.name} ${c.note}`.toLowerCase().includes(needle)));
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

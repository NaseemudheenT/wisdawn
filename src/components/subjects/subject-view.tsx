"use client";

import Link from "next/link";
import { Check, ChevronRight, ClipboardList, FlaskConical, Hourglass } from "lucide-react";
import { subjectById, subjectLessonKey } from "@/data/subjects";
import { useLearner } from "@/lib/learner-store";
import { LiveKnowledge } from "./live-knowledge";
import { cn } from "@/lib/cn";
import { Glyph } from "@/components/ui/glyph";

/** One subject: its units and lessons, the unit project, what's next, and live news from the world. */
export function SubjectView({ id }: { id: string }) {
  const sub = subjectById(id)!;
  const s = useLearner();
  const done = (lid: string) => Boolean(s?.claimed.includes(`act:${subjectLessonKey(lid)}`));
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="grid min-w-0 gap-6">
        <section className="relative overflow-hidden rounded-xl p-6 text-white sm:p-8" style={{ background: `linear-gradient(135deg, ${sub.colour[0]}, ${sub.colour[1]})` }}>
          <span className="absolute -right-2 -top-4 text-[120px] leading-none opacity-90" aria-hidden>
            <Glyph e={sub.icon} size={30} />
          </span>
          <Link href="/courses" className="text-small font-bold text-white/85 hover:text-white">
            ← All courses
          </Link>
          <h1 className="mt-2 max-w-[18ch] font-display text-h1 font-[750] sm:text-display">{sub.name}</h1>
          <p className="mt-1 max-w-[46ch] text-lead font-semibold text-white/90">{sub.tagline}</p>
        </section>
        {sub.units.map((u, ui) => (
          <section key={u.id} className="glass rounded-xl p-5" aria-labelledby={`${u.id}-h`}>
            <p className="text-caption font-bold text-ink">Unit {ui + 1}</p>
            <h2 id={`${u.id}-h`} className="font-display text-h2 font-[700]">
              {u.title}
            </h2>
            <p className="mt-1 text-small font-semibold text-fg-2">{u.why}</p>
            <ol className="mt-4 grid gap-2">
              {u.lessons.map((l, li) => (
                <li key={l.id}>
                  <Link href={`/subjects/${sub.id}/${l.id}`} className="group flex items-center gap-3 rounded-xl bg-subtle p-3 transition-colors hover:bg-muted">
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-full font-display font-[700]", done(l.id) ? "bg-ok text-white" : "bg-elevated")}>
                      {done(l.id) ? <Check className="size-5" strokeWidth={3} aria-label="Done" /> : li + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{l.title}</span>
                      <span className="flex items-center gap-2 text-caption font-semibold text-fg-2">
                        {l.minutes} min{l.lab ? <><span aria-hidden>·</span><FlaskConical className="size-3.5" aria-hidden /> Lab</> : null}
                      </span>
                    </span>
                    <ChevronRight className="size-5 text-fg-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </li>
              ))}
            </ol>
            <div className="mt-4 rounded-xl border-2 border-dashed border-line p-4">
              <p className="flex items-center gap-2 font-display text-h3 font-[650]">
                <ClipboardList className="size-5 text-ink" aria-hidden /> Project: {u.project.title}
              </p>
              <p className="mt-1 text-small text-fg-2">{u.project.brief}</p>
              <p className="mt-2 text-small">
                <span className="font-bold">You make: </span>
                {u.project.makes}
              </p>
              <ul className="mt-2 grid gap-1 text-small text-fg-2">
                {u.project.rubric.map((r) => (
                  <li key={r} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden /> {r}
                  </li>
                ))}
              </ul>
              <Link href="/classes" className="mt-3 inline-flex h-10 items-center rounded-xl bg-brand px-4 text-small font-bold text-white">
                Hand it in to a class
              </Link>
            </div>
          </section>
        ))}
        <section className="glass rounded-xl p-5">
          <h2 className="flex items-center gap-2 font-display text-h3 font-[650]">
            <Hourglass className="size-5 text-fg-3" aria-hidden /> Coming next
          </h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {sub.next.map((n) => (
              <li key={n} className="rounded-full bg-subtle px-3 py-1 text-small font-semibold text-fg-2">
                {n}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <aside className="h-fit xl:sticky xl:top-24">
        <LiveKnowledge subject={sub} />
      </aside>
    </div>
  );
}

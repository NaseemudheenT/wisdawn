"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, Search, Volume2, X } from "lucide-react";
import { speak } from "@/lib/speech";
import { getLessonContent } from "@/data/lessons";
import { course, type CourseLesson } from "@/lib/progress";
import type { Exercise } from "@/data/types";

type RuleEx = Extract<Exercise, { kind: "rule" }>;
type PitfallEx = Extract<Exercise, { kind: "pitfall" }>;
type Entry = (RuleEx | PitfallEx) & { lesson: CourseLesson; text: string };

/** Every grammar rule from the written lessons, in one searchable handbook. */
export function Handbook() {
  const [q, setQ] = useState("");
  const [only, setOnly] = useState<"all" | "rule" | "pitfall">("all");
  const rules = useMemo(
    () =>
      course
        .filter((l) => l.ready)
        .flatMap((l) =>
          (getLessonContent(l.id)?.exercises ?? []).flatMap((e): Entry[] =>
            e.kind === "rule" ? [{ ...e, lesson: l, text: `${e.title} ${e.body} ${(e.table?.rows ?? []).flat().join(" ")} ${(e.points ?? []).join(" ")}` }] : e.kind === "pitfall" ? [{ ...e, lesson: l, text: `${e.title} ${e.items.map((i) => `${i.wrong} ${i.right} ${i.why}`).join(" ")}` }] : [],
          ),
        ),
    [],
  );
  const shown = rules.filter((r) => (only === "all" || r.kind === only) && `${r.text} ${r.lesson.title}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="grid gap-5">
      <label className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-fg-3" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search rules: “present simple”, “some”, “was”…" className="h-12 w-full rounded-full border border-line bg-subtle pl-11 pr-4 focus:border-ink focus:outline-none" />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["all", "Everything"],
            ["rule", "Rules"],
            ["pitfall", "Common mistakes"],
          ] as const
        ).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={only === k} onClick={() => setOnly(k)} className={only === k ? "h-9 rounded-full bg-brand px-4 text-small font-bold text-white" : "glass h-9 rounded-full px-4 text-small font-bold text-fg-2"}>
            {label}
          </button>
        ))}
        <span className="ml-auto text-small font-bold text-fg-2">
          {shown.length} of {rules.length}
        </span>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {shown.map((r) => (
          <article key={`${r.lesson.id}-${r.id}`} className="glass grid content-start gap-3 rounded-2xl p-5">
            <div>
              <p className="text-caption font-bold text-fg-3">
                {r.lesson.unit.levelId === "pre-a1" ? "Pre-A1" : r.lesson.unit.levelId.toUpperCase()} · Unit {r.lesson.unit.number}
              </p>
              <h3 className="font-display text-h3 font-[600]">{r.kind === "pitfall" ? `Watch out: ${r.title}` : r.title}</h3>
            </div>
            {r.kind === "pitfall" ? (
              <ul className="grid gap-2">
                {r.items.map((it) => (
                  <li key={it.wrong} className="grid gap-1 rounded-xl bg-subtle p-3 text-small">
                    <span className="flex items-start gap-2 font-semibold text-bad line-through decoration-2">
                      <X className="mt-0.5 size-4 shrink-0" aria-hidden />
                      {it.wrong}
                    </span>
                    <span className="flex items-start gap-2 font-bold text-ok">
                      <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
                      {it.right}
                    </span>
                    <span className="pl-6 text-fg-2">{it.why}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {r.kind === "rule" ? <p className="text-fg-2">{r.body}</p> : null}
            {r.kind === "rule" && r.table ? (
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-small">
                  <thead className="bg-subtle">
                    <tr>
                      {r.table.head.map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-bold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {r.table.rows.map((row, i) => (
                      <tr key={i} className="border-t border-line">
                        {row.map((c, j) => (
                          <td key={j} className="px-3 py-2 font-semibold">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {r.kind === "rule" && r.examples?.length ? (
              <ul className="grid gap-1">
                {r.examples.map((ex) => (
                  <li key={ex.text}>
                    <button type="button" onClick={() => speak(ex.text)} className="flex items-center gap-2 rounded-lg px-1 text-left font-semibold hover:bg-subtle">
                      <Volume2 className="size-4 shrink-0 text-ink" aria-hidden />
                      {ex.text}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            {r.kind === "rule" && r.points?.length ? (
              <ul className="grid list-disc gap-1 pl-5 text-small font-semibold">
                {r.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            ) : null}
            <Link href={`/lesson/${r.lesson.id}`} className="text-small font-bold text-ink hover:underline">
              Open the lesson: {r.lesson.title}
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

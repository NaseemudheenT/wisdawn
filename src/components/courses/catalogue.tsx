"use client";

import { useState } from "react";
import { Check, Search, Sparkles } from "lucide-react";
import { DIVISIONS, catalogueCounts } from "@/data/catalogue";
import { courses } from "@/lib/courses";
import { learnHref, switchCourse } from "@/lib/active-course";
import { addCourse } from "@/lib/my-courses";
import { openWis } from "@/components/wis/wis";
import { cn } from "@/lib/cn";
import { Glyph } from "@/components/ui/glyph";

/**
 * The whole Wisdawn curriculum, division by division, with Languages first and grouped by continent. Ready courses
 * open straight away; courses in preparation say so, and Wis can already teach the subject in conversation.
 */
export function Catalogue() {
  const [div, setDiv] = useState(DIVISIONS[0].id);
  const [q, setQ] = useState("");
  const { total, ready } = catalogueCounts();
  const needle = q.trim().toLowerCase();
  const shown = needle ? DIVISIONS : DIVISIONS.filter((d) => d.id === div);
  const start = (id: string) => {
    const c = courses.find((x) => x.id === id);
    if (!c) return;
    addCourse(c.id);
    switchCourse(c.id, learnHref(c));
  };
  return (
    <section aria-labelledby="cat-h" className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="cat-h" className="font-display text-h2 font-[700]">
            The Wisdawn curriculum
          </h2>
          <p className="text-small font-semibold text-fg-2">
            {total} subjects and languages in {DIVISIONS.length} divisions. {ready} are ready with full lessons; the rest are being written, and Wis can already teach them in conversation.
          </p>
        </div>
        <label className="relative w-full max-w-xs">
          <span className="sr-only">Find a subject or language</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-3" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a subject or language" className="h-11 w-full rounded-full bg-subtle pl-10 pr-4 text-small font-semibold outline-none focus:ring-2 focus:ring-ink/40" />
        </label>
      </div>
      {!needle ? (
        <div role="tablist" aria-label="Divisions" className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {DIVISIONS.map((d) => (
            <button key={d.id} role="tab" aria-selected={div === d.id} type="button" onClick={() => setDiv(d.id)} className={cn("inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-small font-bold", div === d.id ? "bg-brand text-white" : "glass text-fg-2 hover:text-fg")}>
              <Glyph e={d.icon} size={16} />
              {d.name}
            </button>
          ))}
        </div>
      ) : null}
      {shown.map((d) => {
        const groups = d.groups.map((g) => ({ ...g, items: g.items.filter((i) => !needle || i.name.toLowerCase().includes(needle)) })).filter((g) => g.items.length);
        if (!groups.length) return null;
        return (
          <div key={d.id} className="glass grid gap-4 rounded-[28px] p-5">
            <div>
              <h3 className="font-display text-h3 font-[700]">
                <Glyph e={d.icon} size={18} /> {d.name}
              </h3>
              <p className="text-small font-semibold text-fg-2">{d.line}</p>
            </div>
            {groups.map((g) => (
              <div key={g.name} className="grid gap-2">
                {d.groups.length > 1 ? <p className="text-small font-bold text-fg-3">{g.name}</p> : null}
                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {g.items.map((i) => (
                    <li key={i.name}>
                      {i.course ? (
                        <button type="button" onClick={() => start(i.course!)} className="flex w-full items-center gap-2 rounded-2xl bg-ink-soft p-3 text-left hover:ring-2 hover:ring-ink/40">
                          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-good text-white">
                            <Check className="size-4" strokeWidth={3} aria-hidden />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-bold">{i.name}</span>
                            <span className="block text-caption font-semibold text-fg-2">Ready: start now</span>
                          </span>
                        </button>
                      ) : (
                        <button type="button" onClick={() => openWis(`Teach me ${i.name} from the very beginning, one small step at a time.`, true)} className="flex w-full items-center gap-2 rounded-2xl bg-subtle p-3 text-left hover:ring-2 hover:ring-line-strong" title="The full course is being written. Wis can teach it now.">
                          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-fg-2">
                            <Sparkles className="size-3.5" aria-hidden />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-bold">{i.name}</span>
                            <span className="block text-caption font-semibold text-fg-3">{i.note ?? "In preparation · learn with Wis"}</span>
                          </span>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );
      })}
    </section>
  );
}

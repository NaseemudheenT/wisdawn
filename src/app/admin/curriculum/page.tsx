import type { Metadata } from "next";
import { ArrowDown, ArrowUp, GripVertical, Plus } from "lucide-react";
import { levels, units } from "@/data/curriculum";
import { Button } from "@/components/ui/button";
import { Badge, LevelBadge } from "@/components/ui/primitives";
import { AdminHeader } from "@/components/admin/ui";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Curriculum" };

export default function CurriculumAdmin() {
  return (
    <>
      <AdminHeader
        title="Curriculum"
        description="Levels, units, chapters and lessons. Set prerequisites and order without touching code."
        actions={<Button icon={<Plus aria-hidden />}>Add unit</Button>}
      />
      <ScreenState skeleton="table">
        <div className="mb-6 flex flex-wrap gap-2">
          {levels.map((l) => (
            <span key={l.id} className={l.id === "pre-a1" ? "rounded-full bg-brand px-3 py-1.5 text-small font-bold text-on-ink" : "rounded-full bg-subtle px-3 py-1.5 text-small font-bold text-fg-2"}>
              {l.code} <span className="font-normal opacity-80">{l.id === "pre-a1" ? `${units.length} units` : `${l.plannedUnits} planned`}</span>
            </span>
          ))}
        </div>
        <ol className="grid gap-2">
          {units.map((u, i) => {
            const lessons = u.chapters.flatMap((c) => c.lessons);
            return (
              <li key={u.id} className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-surface px-3 py-3">
                <GripVertical className="size-5 text-fg-3" aria-hidden />
                <span className="w-8 font-display text-h3 font-[750] tabular text-fg-2">{u.number}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{u.title}</span>
                  <span className="block text-small text-fg-2">
                    {u.chapters.length} chapters, {lessons.length} lessons. Requires: {i === 0 ? "none" : `Unit ${u.number - 1} exam`}
                  </span>
                </span>
                <LevelBadge level={u.levelId} />
                <Badge tone={i < 2 ? "ok" : i < 4 ? "info" : "neutral"}>{i < 2 ? "Published" : i < 4 ? "In review" : "Draft"}</Badge>
                <span className="flex">
                  <button type="button" disabled={i === 0} className="grid size-9 place-items-center rounded-full text-fg-2 hover:bg-subtle disabled:opacity-30" aria-label={`Move ${u.title} up`}>
                    <ArrowUp className="size-4" aria-hidden />
                  </button>
                  <button type="button" disabled={i === units.length - 1} className="grid size-9 place-items-center rounded-full text-fg-2 hover:bg-subtle disabled:opacity-30" aria-label={`Move ${u.title} down`}>
                    <ArrowDown className="size-4" aria-hidden />
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
      </ScreenState>
    </>
  );
}

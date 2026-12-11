"use client";

import { Clock, Target, Trophy } from "lucide-react";
import { getUnit } from "@/data/curriculum";
import { useLearner } from "@/lib/learner-store";
import { lessonStates, withStates } from "@/lib/progress";
import { Badge, Card, LevelBadge, ProgressBar, Stat } from "@/components/ui/primitives";
import { UnitSpine } from "./path";

/** A unit's guide: what it covers and every lesson with its live status. */
export function UnitView({ unitId }: { unitId: string }) {
  const s = useLearner();
  const base = getUnit(unitId);
  if (!s || !base) return <div className="h-96 animate-pulse rounded-xl bg-subtle" aria-busy="true" />;
  const unit = withStates(base, lessonStates(s));
  const lessons = unit.chapters.flatMap((c) => c.lessons);
  const done = lessons.filter((l) => l.status === "done").length;
  const minutes = lessons.reduce((a, l) => a + l.minutes, 0);
  const exam = lessons.find((l) => l.kind === "exam");
  const examScore = exam ? s.lessons[exam.id]?.best : undefined;

  return (
    <>
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <Stat icon={<Target aria-hidden />} tone="ink" value={`${done}/${lessons.length}`} label="Lessons done" />
        </Card>
        <Card className="p-4">
          <Stat icon={<Clock aria-hidden />} tone="info" value={`${minutes} min`} label="Study time" />
        </Card>
        <Card className="p-4">
          <Stat icon={<Trophy aria-hidden />} tone={examScore !== undefined ? "ok" : "neutral"} value={examScore !== undefined ? `${examScore}%` : "Not yet"} label="Unit exam" />
        </Card>
      </div>
      <Card className="mb-8 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-h3 font-[600]">What you will learn</h2>
          <LevelBadge level={unit.levelId} />
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {unit.covers.map((c) => (
            <li key={c}>
              <Badge tone="neutral" className="h-8 px-3 text-small">
                {c}
              </Badge>
            </li>
          ))}
        </ul>
        <ProgressBar className="mt-5" value={unit.progress} label="Unit progress" tone={unit.status === "done" ? "ok" : "ink"} />
      </Card>
      <section aria-labelledby="lessons-h">
        <h2 id="lessons-h" className="mb-3 font-display text-h3 font-[600]">
          Lessons
        </h2>
        <div className="glass rounded-xl p-2 sm:p-3">
          <UnitSpine unit={unit} />
        </div>
      </section>
    </>
  );
}

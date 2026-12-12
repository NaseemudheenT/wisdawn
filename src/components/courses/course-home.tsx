"use client";

import { BookOpenCheck, Clock, Info, Trophy } from "lucide-react";
import { shortCourses } from "@/data/short-courses";
import { useLearner } from "@/lib/learner-store";
import { courseCurrent, coursePath, courseTotals } from "@/lib/course-progress";
import { Badge, Card, ProgressBar, Stat } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { CharacterSays, type CharacterId } from "@/components/art/characters";
import { UnitNumber, UnitSpine } from "@/components/learn/path";
import { cn } from "@/lib/cn";

/** A short course's home: progress, the next lesson, and every unit, opened one lesson at a time. */
export function CourseHome({
  courseKey,
  guide,
  lines,
  note,
  coversLang,
}: {
  courseKey: string;
  guide: CharacterId;
  /** What the guide says before starting, on the way, and at the end. */
  lines: [start: string, going: string, done: string];
  note?: string;
  /** Language of the topic chips (fr, es), so screen readers read them right. */
  coversLang?: string;
}) {
  const s = useLearner();
  const c = shortCourses[courseKey];
  if (!s || !c)
    return (
      <div
        className="h-96 animate-pulse rounded-xl bg-subtle"
        aria-busy="true"
      />
    );
  const units = coursePath(c, s);
  const totals = courseTotals(c, s);
  const next = courseCurrent(c, s);
  const minutes = c.list.reduce((a, l) => a + l.minutes, 0);
  const reviews = c.list.filter((l) => l.kind === "exam");
  const passed = reviews.filter(
    (l) => (s.lessons[l.id]?.best ?? 0) >= 70,
  ).length;

  return (
    <div className="grid gap-8">
      <Card className="grid gap-6 p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-center">
        <div className="grid gap-4">
          <CharacterSays
            id={guide}
            text={next ? (totals.done === 0 ? lines[0] : lines[1]) : lines[2]}
          />
          <ProgressBar
            value={totals.percent}
            label={`${totals.done} of ${totals.total} ${c.name} lessons`}
            tone={next ? "ink" : "ok"}
          />
        </div>
        <div className="grid gap-2 md:min-w-56">
          {next ? (
            <ButtonLink href={`/lesson/${c.key}/${next.id}`} size="lg">
              {totals.done === 0 ? `Start ${c.name}` : "Continue"}
            </ButtonLink>
          ) : (
            <ButtonLink
              href={`/lesson/${c.key}/${c.list[0].id}`}
              size="lg"
              variant="secondary"
            >
              Practise from the start
            </ButtonLink>
          )}
          {next ? (
            <p className="text-center text-small text-fg-2">
              Next:{" "}
              {next.kind === "exam" ? `Unit ${next.unit} review` : next.title}
            </p>
          ) : null}
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <Stat
            icon={<BookOpenCheck aria-hidden />}
            tone="ink"
            value={`${totals.done}/${totals.total}`}
            label="Lessons done"
          />
        </Card>
        <Card className="p-4">
          <Stat
            icon={<Clock aria-hidden />}
            tone="info"
            value={`${minutes} min`}
            label="Whole course"
          />
        </Card>
        <Card className="p-4">
          <Stat
            icon={<Trophy aria-hidden />}
            tone={passed ? "ok" : "neutral"}
            value={`${passed}/${reviews.length}`}
            label="Unit reviews passed"
          />
        </Card>
      </div>

      {units.map((u) => (
        <section
          key={u.id}
          aria-labelledby={`${u.id}-h`}
          className="grid gap-4"
        >
          <div className="flex items-center gap-4">
            <UnitNumber unit={u} size={56} />
            <div className="min-w-0">
              <h2 id={`${u.id}-h`} className="font-display text-h3 font-[600]">
                Unit {u.number}: {u.title}
              </h2>
              <p className="text-fg-2">{u.summary}</p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-2" aria-label="What you will learn">
            {u.covers.map((cv) => (
              <li key={cv}>
                <Badge tone="neutral" className="h-8 px-3 text-small">
                  <span lang={coversLang} className={cn(c.code && "font-mono")}>
                    {cv}
                  </span>
                </Badge>
              </li>
            ))}
          </ul>
          <div className="glass rounded-xl p-2 sm:p-3">
            <UnitSpine unit={u} hrefFor={(id) => `/lesson/${c.key}/${id}`} />
          </div>
        </section>
      ))}

      {note ? (
        <Card className="flex items-start gap-3 p-5">
          <Info className="mt-0.5 size-5 shrink-0 text-fg-2" aria-hidden />
          <p className="text-small text-fg-2">{note}</p>
        </Card>
      ) : null}
    </div>
  );
}

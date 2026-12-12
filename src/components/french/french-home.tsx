"use client";

import { BookOpenCheck, Clock, Languages, Trophy } from "lucide-react";
import { frenchCourse } from "@/data/french";
import { useLearner } from "@/lib/learner-store";
import { frenchCurrent, frenchPath, frenchTotals } from "@/lib/french-progress";
import { Badge, Card, ProgressBar, Stat } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { CharacterSays } from "@/components/art/characters";
import { UnitNumber, UnitSpine } from "@/components/learn/path";

/** The French course: four units set in Paris, opened one lesson at a time. */
export function FrenchHome() {
  const s = useLearner();
  if (!s)
    return (
      <div
        className="h-96 animate-pulse rounded-xl bg-subtle"
        aria-busy="true"
      />
    );
  const units = frenchPath(s);
  const totals = frenchTotals(s);
  const next = frenchCurrent(s);
  const minutes = frenchCourse.reduce((a, l) => a + l.minutes, 0);
  const reviews = frenchCourse.filter((l) => l.kind === "exam");
  const passed = reviews.filter(
    (l) => (s.lessons[l.id]?.best ?? 0) >= 70,
  ).length;

  return (
    <div className="grid gap-8">
      <Card className="grid gap-6 p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-center">
        <div className="grid gap-4">
          <CharacterSays
            id="sunny"
            text={
              next
                ? totals.done === 0
                  ? "Paris is waiting. Your first French lesson takes five minutes."
                  : "Bravo! Ready for the next one?"
                : "You finished the French starter course. Magnifique!"
            }
          />
          <ProgressBar
            value={totals.percent}
            label={`${totals.done} of ${totals.total} French lessons`}
            tone={next ? "ink" : "ok"}
          />
        </div>
        <div className="grid gap-2 md:min-w-56">
          {next ? (
            <ButtonLink href={`/lesson/fr/${next.id}`} size="lg">
              {totals.done === 0 ? "Start French" : "Continue"}
            </ButtonLink>
          ) : (
            <ButtonLink
              href={`/lesson/fr/${frenchCourse[0].id}`}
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
            {u.covers.map((c) => (
              <li key={c}>
                <Badge tone="neutral" className="h-8 px-3 text-small">
                  <span lang="fr">{c}</span>
                </Badge>
              </li>
            ))}
          </ul>
          <div className="glass rounded-xl p-2 sm:p-3">
            <UnitSpine unit={u} hrefFor={(id) => `/lesson/fr/${id}`} />
          </div>
        </section>
      ))}

      <Card className="flex items-start gap-3 p-5">
        <Languages className="mt-0.5 size-5 shrink-0 text-fg-2" aria-hidden />
        <p className="text-small text-fg-2">
          Lessons speak French with your device&apos;s French voice and listen
          with its speech recognition. If you can&apos;t hear French, add a
          French voice in your device&apos;s language settings.
        </p>
      </Card>
    </div>
  );
}

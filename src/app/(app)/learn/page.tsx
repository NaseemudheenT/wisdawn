import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Lock } from "lucide-react";
import { levels, units } from "@/data/curriculum";
import { ButtonLink } from "@/components/ui/button";
import { Badge, LevelBadge, ProgressBar } from "@/components/ui/primitives";
import { UnitNumber, UnitSpine } from "@/components/learn/path";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  const level = levels[0];
  return (
    <ScreenState
      skeleton="list"
      locked={{
        title: "This level is locked",
        body: "Finish Pre-A1 or take the placement test to start A1.",
        requirement: "Pass the Pre-A1 final assessment",
        action: { label: "Take the placement test", href: "/onboarding/placement" },
      }}
      empty={{
        title: "No course yet",
        body: "Choose where to start. You can begin at the alphabet or take a short placement test.",
        action: { label: "Choose a starting point", href: "/onboarding/level" },
      }}
    >
      <header className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <LevelBadge level="pre-a1" />
          <Link href="/learn/levels" className="inline-flex items-center gap-0.5 text-small font-bold text-ink hover:underline">
            All levels <ChevronRight className="size-4" aria-hidden />
          </Link>
        </div>
        <h1 className="font-display text-h1 font-[700] sm:text-display">{level.name}</h1>
        <p className="mt-2 max-w-[60ch] text-lead text-fg-2">{level.summary}</p>
        <div className="mt-5 flex items-center gap-4">
          <ProgressBar value={level.progress} label="Pre-A1 progress" color="var(--lv-pre)" className="max-w-sm" />
          <span className="shrink-0 text-small font-bold tabular">{level.progress}% complete</span>
        </div>
      </header>

      <ol className="flex flex-col gap-6">
        {units.map((unit) => (
          <li key={unit.id}>
            <section
              aria-labelledby={`${unit.id}-title`}
              className={unit.status === "locked" ? "rounded-lg border border-line bg-surface/60" : "rounded-lg border border-line bg-surface"}
            >
              <div className="flex items-center gap-4 p-4 sm:p-5">
                <UnitNumber unit={unit} size={56} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 id={`${unit.id}-title`} className="font-display text-h3 font-[700]">
                      {unit.title}
                    </h2>
                    {unit.status === "done" ? <Badge tone="ok">Complete</Badge> : null}
                    {unit.status === "current" ? <Badge tone="hl">In progress</Badge> : null}
                  </div>
                  <p className="text-small text-fg-2">{unit.summary}</p>
                </div>
                <Link
                  href={`/learn/unit/${unit.id}`}
                  className="hidden shrink-0 items-center gap-0.5 rounded-full px-3 py-2 text-small font-bold text-ink hover:bg-ink-soft sm:inline-flex"
                >
                  Unit details <ChevronRight className="size-4" aria-hidden />
                </Link>
              </div>
              {unit.status === "current" ? (
                <div className="border-t border-line px-2 pb-3 pt-2 sm:px-3">
                  <UnitSpine unit={unit} />
                </div>
              ) : unit.status === "done" ? (
                <div className="flex items-center gap-4 border-t border-line px-5 py-3">
                  <ProgressBar value={100} tone="ok" size="sm" label={`${unit.title} complete`} />
                  <Link href={`/learn/unit/${unit.id}`} className="shrink-0 text-small font-bold text-ink hover:underline">
                    Review lessons
                  </Link>
                </div>
              ) : (
                <p className="flex items-center gap-2 border-t border-line px-5 py-3 text-small text-fg-3">
                  <Lock className="size-4" aria-hidden />
                  Opens when you pass the Unit {unit.number - 1} exam
                </p>
              )}
            </section>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-col items-start gap-3 rounded-lg bg-subtle p-5 sm:flex-row sm:items-center">
        <p className="flex-1 text-fg-2">
          Already know some of this? A placement test can move you ahead. Your progress here is kept either way.
        </p>
        <ButtonLink href="/onboarding/placement" variant="secondary">
          Take the placement test
        </ButtonLink>
      </div>
    </ScreenState>
  );
}

import type { Metadata } from "next";
import { Check, Lock } from "lucide-react";
import { levelColor, levels } from "@/data/curriculum";
import { ButtonLink } from "@/components/ui/button";
import { Badge, PageHeader, ProgressBar } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";
import { LevelPath } from "@/components/learn/level-path";

export const metadata: Metadata = { title: "All levels" };

export default function LevelsPage() {
  return (
    <>
      <PageHeader
        back={{ href: "/learn", label: "Back to course" }}
        title="From first letter to fluent"
        description="Seven levels, mapped to the Common European Framework of Reference (CEFR). Each level ends with an assessment that checks every skill separately."
      />
      <ScreenState skeleton="list">
        <section aria-label="Your learning path" className="glass mb-8 rounded-xl p-5 sm:p-6">
          <h2 className="font-display text-h3 font-[700]">Your learning path</h2>
          <p className="mb-5 text-small text-fg-2">From Pre-A1 to C2, step by step</p>
          <LevelPath />
        </section>
        <h2 className="mb-4 font-display text-h2 font-[700]">What you can do at each level</h2>
        <ol className="relative flex flex-col gap-4">
          {levels.map((lv, i) => (
            <li key={lv.id}>
              <section
                aria-labelledby={`${lv.id}-h`}
                className={
                  lv.status === "current"
                    ? "glass rounded-lg border-2 p-5 sm:p-6"
                    : "glass rounded-lg p-5 sm:p-6"
                }
                style={lv.status === "current" ? { borderColor: levelColor[lv.id] } : undefined}
              >
                <div className="flex items-start gap-5">
                  <span
                    className="font-display text-[2.6rem] font-[800] leading-none tracking-[-0.04em] tabular sm:w-28 sm:text-[3.4rem]"
                    style={{ color: levelColor[lv.id], fontStretch: "85%" }}
                  >
                    {lv.code}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 id={`${lv.id}-h`} className="font-display text-h2 font-[700]">
                        {lv.name}
                      </h2>
                      {lv.status === "current" ? <Badge tone="hl">Your level</Badge> : null}
                      {lv.status === "locked" ? (
                        <Badge icon={<Lock aria-hidden />}>Locked</Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 text-fg-2">{lv.summary}</p>
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {lv.outcomes.map((o) => (
                        <li key={o} className="flex gap-2 text-small">
                          <Check className="mt-0.5 size-4 shrink-0" style={{ color: levelColor[lv.id] }} aria-hidden />
                          {o}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      {lv.status === "current" ? (
                        <>
                          <ProgressBar value={lv.progress} color={levelColor[lv.id]} className="max-w-xs" label={`${lv.code} progress`} />
                          <span className="text-small font-bold tabular">{lv.progress}%</span>
                          <ButtonLink href="/learn" size="sm" className="ml-auto">
                            Continue
                          </ButtonLink>
                        </>
                      ) : (
                        <>
                          <span className="text-small text-fg-3">{lv.plannedUnits} units planned</span>
                          {i === 1 ? (
                            <ButtonLink href="/onboarding/placement" size="sm" variant="secondary" className="ml-auto">
                              Test out of Pre-A1
                            </ButtonLink>
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-small text-fg-3">
          Level outcomes are our summary of the CEFR global scale. Proverba certificates show your results on our
          assessments; they are not official CEFR certification.
        </p>
      </ScreenState>
    </>
  );
}

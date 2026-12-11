import type { Metadata } from "next";
import { Check, Lock } from "lucide-react";
import { levelColor, levels } from "@/data/curriculum";
import { ButtonLink } from "@/components/ui/button";
import { Badge, PageHeader } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";
import { LevelPath } from "@/components/learn/level-path";

export const metadata: Metadata = { title: "All levels" };

export default function LevelsPage() {
  return (
    <>
      <PageHeader
        back={{ href: "/learn", label: "Back to course" }}
        title="From first letter to fluent"
        description="Seven levels mapped to the CEFR, the international scale for language ability."
      />
      <ScreenState skeleton="list">
        <section aria-label="Your learning path" className="glass mb-8 rounded-xl p-5 sm:p-6">
          <h2 className="font-display text-h3 font-[700]">Your learning path</h2>
          <p className="mb-5 text-small text-fg-2">From Pre-A1 to C2, step by step</p>
          <LevelPath />
        </section>
        <h2 className="mb-4 font-display text-h2 font-[700]">What you can do at each level</h2>
        <ol className="relative flex flex-col gap-4">
          {levels.map((lv) => (
            <li key={lv.id}>
              <section
                aria-labelledby={`${lv.id}-h`}
                className={
                  lv.ready ? "glass rounded-lg border-2 p-5 sm:p-6" : "glass rounded-lg p-5 sm:p-6"
                }
                style={lv.ready ? { borderColor: levelColor[lv.id] } : undefined}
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
                      {lv.ready ? <Badge tone="ok">Available</Badge> : <Badge icon={<Lock aria-hidden />}>In preparation</Badge>}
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
                    {lv.grammar ? (
                      <div className="mt-5 grid gap-4 sm:grid-cols-3">
                        {[
                          { label: "Grammar", items: lv.grammar },
                          { label: "Vocabulary", items: lv.vocabulary ?? [] },
                          { label: "Pronunciation", items: lv.pronunciation ?? [] },
                        ].map((col) => (
                          <div key={col.label} className="rounded-xl bg-subtle p-4">
                            <p className="mb-2 text-small font-bold" style={{ color: levelColor[lv.id] }}>
                              {col.label}
                            </p>
                            <ul className="grid gap-1 text-small font-semibold text-fg-2">
                              {col.items.map((it) => (
                                <li key={it}>{it}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {lv.completionTask ? (
                      <p className="mt-4 text-small font-semibold text-fg-2">
                        <span className="font-bold text-fg">Completion task: </span>
                        {lv.completionTask}
                      </p>
                    ) : null}
                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      {lv.ready ? (
                        <>
                          <ButtonLink href="/learn" size="sm" className="ml-auto">
                            Continue
                          </ButtonLink>
                        </>
                      ) : (
                        <>
                          <span className="text-small text-fg-3">{lv.plannedUnits} units planned. Lessons are being written.</span>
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
          Level outcomes are our summary of the CEFR global scale. Wisdawn results are an estimated learning level based on
          our assessments; they are not an official CEFR result or certificate.
        </p>
      </ScreenState>
    </>
  );
}

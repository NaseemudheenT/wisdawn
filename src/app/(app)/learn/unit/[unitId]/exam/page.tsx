import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, Ear, Lightbulb, RotateCcw, SpellCheck, BookOpenText } from "lucide-react";
import { getUnit, units } from "@/data/curriculum";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Card, PageHeader, ProgressBar } from "@/components/ui/primitives";
import { LockedState } from "@/components/ui/states";
import { ScreenState } from "@/components/shell/preview";

export function generateStaticParams() {
  return units.map((u) => ({ unitId: u.id }));
}

export const metadata: Metadata = { title: "Unit exam" };

const sections = [
  { icon: Ear, name: "Listening", questions: 8, pass: 75 },
  { icon: SpellCheck, name: "Spelling", questions: 6, pass: 75 },
  { icon: BookOpenText, name: "Reading", questions: 6, pass: 75 },
];

export default async function ExamPage({ params }: PageProps<"/learn/unit/[unitId]/exam">) {
  const { unitId } = await params;
  const unit = getUnit(unitId);
  if (!unit) notFound();
  const examLesson = unit.chapters.flatMap((c) => c.lessons).find((l) => l.kind === "exam");
  const lessonsLeft = unit.chapters.flatMap((c) => c.lessons).filter((l) => l.kind !== "exam" && l.status !== "done").length;
  const passed = unit.status === "done";

  return (
    <>
      <PageHeader
        back={{ href: `/learn/unit/${unit.id}`, label: `Unit ${unit.number}: ${unit.title}` }}
        title={`Unit ${unit.number} exam`}
        description="Checks each skill from this unit separately, so a strong skill can't hide a weak one."
      />
      <ScreenState skeleton="detail">
        {passed ? (
          <Card className="mb-6 border-ok-strong/40 bg-ok-soft/50 p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-ok-strong text-white dark:text-canvas">
                <Check className="size-5" strokeWidth={3} aria-hidden />
              </span>
              <div className="flex-1">
                <h2 className="font-display text-h3 font-[700]">Passed with 84%</h2>
                <p className="text-small text-fg-2">Taken on Monday. Next unit unlocked.</p>
              </div>
              <Badge tone="ok">Passed</Badge>
            </div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-3">
              {[
                { name: "Listening", score: 88 },
                { name: "Spelling", score: 83 },
                { name: "Reading", score: 80 },
              ].map((s) => (
                <div key={s.name}>
                  <dt className="mb-1 flex justify-between text-small font-semibold">
                    {s.name} <span className="tabular">{s.score}%</span>
                  </dt>
                  <dd>
                    <ProgressBar value={s.score} tone="ok" size="sm" label={`${s.name} score`} />
                  </dd>
                </div>
              ))}
            </dl>
          </Card>
        ) : lessonsLeft > 0 ? (
          <LockedState
            className="mb-6"
            title="Finish the unit first"
            body="The exam opens once every lesson in the unit is complete, so you're tested on things you've actually studied."
            requirement={`${lessonsLeft} lessons left in Unit ${unit.number}`}
            action={{ label: "Continue the unit", href: `/learn/unit/${unit.id}` }}
          />
        ) : null}

        <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-h3 font-[700]">How it works</h2>
            <ul className="mt-4 divide-y divide-line">
              {sections.map((s) => (
                <li key={s.name} className="flex items-center gap-3 py-3">
                  <s.icon className="size-5 text-ink" aria-hidden />
                  <span className="flex-1 font-semibold">{s.name}</span>
                  <span className="text-small text-fg-2 tabular">
                    {s.questions} questions, pass at {s.pass}%
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-small text-fg-2">
              Overall pass mark: 80%. About 12 minutes, untimed. No hints, but you can replay audio as often as you need.
            </p>
          </Card>
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-h3 font-[700]">If you don&apos;t pass</h2>
            <ul className="mt-4 space-y-3 text-small">
              <li className="flex gap-2">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-info" aria-hidden /> You&apos;ll see every mistake with an explanation.
              </li>
              <li className="flex gap-2">
                <RotateCcw className="mt-0.5 size-4 shrink-0 text-info" aria-hidden /> A short review of your weakest section opens straight away.
              </li>
              <li className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-info" aria-hidden /> Retake whenever you finish that review. There&apos;s no limit and no penalty.
              </li>
            </ul>
          </Card>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {examLesson && examLesson.status !== "locked" ? (
            <ButtonLink href={`/lesson/${examLesson.id}`} size="lg">
              {passed ? "Retake exam" : "Start exam"}
            </ButtonLink>
          ) : null}
          <ButtonLink href="/review" size="lg" variant="secondary">
            Review this unit first
          </ButtonLink>
        </div>
      </ScreenState>
    </>
  );
}

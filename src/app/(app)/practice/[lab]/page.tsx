import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, TrendingUp } from "lucide-react";
import { labs } from "@/data/library";
import { DEMO_LESSON_ID, skillMeta } from "@/data/curriculum";
import { mistakes, skillScores } from "@/data/learner";
import { ButtonLink } from "@/components/ui/button";
import { Card, PageHeader, ProgressRing, SectionTitle } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export function generateStaticParams() {
  return labs.map((l) => ({ lab: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/practice/[lab]">): Promise<Metadata> {
  const { lab } = await params;
  return { title: labs.find((l) => l.id === lab)?.name ?? "Lab" };
}

export default async function LabPage({ params }: PageProps<"/practice/[lab]">) {
  const { lab: id } = await params;
  const lab = labs.find((l) => l.id === id);
  if (!lab) notFound();
  const score = skillScores[lab.skill];
  const color = skillMeta[lab.skill].color;
  const related = mistakes.filter((m) => m.skill === lab.skill);

  return (
    <>
      <PageHeader back={{ href: "/practice", label: "Practice" }} title={lab.name} description={lab.summary} />
      <ScreenState
        skeleton="detail"
        empty={{ title: "Nothing to practise here yet", body: `${lab.name} fills up as you meet new material in lessons.`, action: { label: "Go to your course", href: "/learn" } }}
      >
        <Card className="mb-8 p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <ProgressRing value={score.score} size={88} stroke={9} color={color} label={`${skillMeta[lab.skill].label} score`}>
              <span className="font-display text-h2 font-[750] tabular">{score.score}</span>
            </ProgressRing>
            <div className="flex-1">
              <h2 className="font-display text-h3 font-[700]">Your {skillMeta[lab.skill].label.toLowerCase()} score</h2>
              <p className="mt-1 flex items-center gap-1.5 text-small font-semibold text-ok">
                <TrendingUp className="size-4" aria-hidden /> Up {score.trend} points in the last 14 days
              </p>
              <p className="mt-1 text-small text-fg-2">Based on {score.evidence} answers. Scores use recent evidence more than old.</p>
            </div>
            <ButtonLink href={`/lesson/${DEMO_LESSON_ID}`} size="lg">
              {lab.due > 0 ? `Practise ${lab.due} due items` : "Start a session"}
            </ButtonLink>
          </div>
        </Card>

        <section aria-labelledby="acts-h" className="mb-8">
          <SectionTitle id="acts-h">Activities</SectionTitle>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {lab.activities.map((a, i) => (
              <li key={a}>
                <Link href={`/lesson/${DEMO_LESSON_ID}`} className="flex items-center gap-4 px-5 py-4 hover:bg-subtle/70">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden />
                  <span className="flex-1 font-semibold">{a}</span>
                  <span className="text-small text-fg-3">{3 + (i % 3) * 2} min</span>
                  <ChevronRight className="size-5 text-fg-3" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {related.length ? (
          <section aria-labelledby="weak-h">
            <SectionTitle id="weak-h">Worth another look</SectionTitle>
            <ul className="grid gap-3">
              {related.map((m) => (
                <li key={m.id} className="rounded-lg border border-line bg-surface p-4">
                  <p className="text-small text-fg-2">{m.prompt}</p>
                  <p className="mt-1">
                    <span className="font-bold text-bad line-through decoration-2">{m.yours}</span>{" "}
                    <span className="font-bold text-ok">{m.correct}</span>
                  </p>
                  <p className="mt-1 text-small text-fg-2">{m.why}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </ScreenState>
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClipboardCheck, Clock, Target } from "lucide-react";
import { getUnit, units } from "@/data/curriculum";
import { ButtonLink } from "@/components/ui/button";
import { Badge, Card, LevelBadge, PageHeader, ProgressBar, Stat } from "@/components/ui/primitives";
import { LockedState } from "@/components/ui/states";
import { UnitNumber, UnitSpine } from "@/components/learn/path";
import { ScreenState } from "@/components/shell/preview";

export function generateStaticParams() {
  return units.map((u) => ({ unitId: u.id }));
}

export async function generateMetadata({ params }: PageProps<"/learn/unit/[unitId]">): Promise<Metadata> {
  const { unitId } = await params;
  const unit = getUnit(unitId);
  return { title: unit ? `Unit ${unit.number}: ${unit.title}` : "Unit" };
}

export default async function UnitPage({ params }: PageProps<"/learn/unit/[unitId]">) {
  const { unitId } = await params;
  const unit = getUnit(unitId);
  if (!unit) notFound();
  const lessons = unit.chapters.flatMap((c) => c.lessons);
  const done = lessons.filter((l) => l.status === "done").length;
  const minutes = lessons.reduce((a, l) => a + l.minutes, 0);

  return (
    <>
      <PageHeader
        back={{ href: "/learn", label: "Back to course" }}
        title={
          <span className="flex items-center gap-4">
            <UnitNumber unit={unit} size={60} />
            <span>{unit.title}</span>
          </span>
        }
        description={unit.summary}
      />
      <ScreenState skeleton="detail">
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Card className="p-4">
            <Stat icon={<Target aria-hidden />} tone="ink" value={`${done}/${lessons.length}`} label="Lessons done" />
          </Card>
          <Card className="p-4">
            <Stat icon={<Clock aria-hidden />} tone="info" value={`${minutes} min`} label="Total study time" />
          </Card>
          <Card className="p-4">
            <Stat icon={<ClipboardCheck aria-hidden />} tone={unit.status === "done" ? "ok" : "neutral"} value={unit.status === "done" ? "Passed" : "Not yet"} label="Unit exam" />
          </Card>
        </div>

        <Card className="mb-8 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-h3 font-[700]">What this unit covers</h2>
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

        {unit.status === "locked" ? (
          <LockedState
            className="mb-8"
            title={`Unit ${unit.number} is locked`}
            body="You can see what's inside. Lessons open once you pass the exam for the unit before it."
            requirement={`Pass the Unit ${unit.number - 1} exam`}
            action={{ label: "Go to your current unit", href: "/learn/unit/pre-a1-u2" }}
          />
        ) : null}

        <section aria-labelledby="lessons-h">
          <h2 id="lessons-h" className="mb-3 font-display text-h3 font-[700]">
            Lessons
          </h2>
          <div className="rounded-lg border border-line bg-surface p-2 sm:p-3">
            <UnitSpine unit={unit} />
          </div>
        </section>

        <div className="mt-8 flex flex-col gap-3 rounded-lg bg-subtle p-5 sm:flex-row sm:items-center">
          <div className="flex-1">
            <h2 className="font-display text-h3 font-[700]">Unit exam</h2>
            <p className="text-small text-fg-2">20 questions across listening, spelling and reading. Pass with 80% to open the next unit.</p>
          </div>
          <ButtonLink href={`/learn/unit/${unit.id}/exam`} variant={unit.status === "done" ? "secondary" : "primary"}>
            {unit.status === "done" ? "See exam results" : "About the exam"}
          </ButtonLink>
        </div>
      </ScreenState>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Gamepad2, RotateCcw, Timer, Zap } from "lucide-react";
import { games, labs } from "@/data/library";
import { skillMeta } from "@/data/curriculum";
import { skillScores } from "@/data/learner";
import { ButtonLink } from "@/components/ui/button";
import { Badge, PageHeader, SectionTitle, TextLink } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  const due = labs.reduce((a, l) => a + l.due, 0);
  return (
    <>
      <PageHeader title="Practice" description="Train one skill at a time, or play a game that mixes them. Everything here feeds your skill scores." />
      <ScreenState
        skeleton="grid"
        empty={{ title: "Practice opens after your first lesson", body: "Labs and games use words and rules you've already met, so finish one lesson to unlock them.", action: { label: "Start lesson 1", href: "/learn" } }}
      >
        <section className="mb-10 flex flex-col gap-4 rounded-lg bg-hl-soft p-5 sm:flex-row sm:items-center sm:p-6">
          <span className="grid size-12 shrink-0 place-items-center rounded-md bg-hl text-on-hl">
            <RotateCcw className="size-6" aria-hidden />
          </span>
          <div className="flex-1">
            <h2 className="font-display text-h3 font-[700]">{due} items are due across your labs</h2>
            <p className="text-small text-fg-2">A mixed review session takes them in the best order: weakest first.</p>
          </div>
          <ButtonLink href="/review">Start mixed review</ButtonLink>
        </section>

        <section aria-labelledby="labs-h" className="mb-10">
          <SectionTitle id="labs-h">Skill labs</SectionTitle>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {labs.map((lab) => (
              <li key={lab.id}>
                <Link
                  href={`/practice/${lab.id}`}
                  className="group flex h-full flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-line-strong"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="h-1.5 w-10 rounded-full" style={{ background: skillMeta[lab.skill].color }} aria-hidden />
                    {lab.due > 0 ? <Badge tone="hl">{lab.due} due</Badge> : null}
                  </div>
                  <h3 className="mt-4 font-display text-h3 font-[700]">{lab.name}</h3>
                  <p className="mt-1 flex-1 text-small text-fg-2">{lab.summary}</p>
                  <p className="mt-4 text-caption font-semibold text-fg-3">
                    {skillMeta[lab.skill].label} score {skillScores[lab.skill].score}, {lab.activities.length} activity types
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="games-h" className="mb-10">
          <SectionTitle id="games-h" action={<TextLink href="/challenges">Challenge modes</TextLink>}>
            Games
          </SectionTitle>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {games.map((g) => (
              <li key={g.id}>
                <Link href="/challenges" className="flex items-center gap-4 rounded-md border border-line bg-surface p-3 transition-colors hover:border-line-strong">
                  <span
                    className="grid size-11 shrink-0 place-items-center rounded-sm text-white"
                    style={{ background: skillMeta[g.skill].color }}
                  >
                    <Gamepad2 className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{g.name}</span>
                    <span className="block truncate text-small text-fg-2">{g.summary}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-caption font-semibold text-fg-3">
                    <Timer className="size-3.5" aria-hidden /> {g.minutes} min
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <p className="flex items-start gap-2 text-small text-fg-3">
          <Zap className="mt-0.5 size-4 shrink-0" aria-hidden />
          Games never take away hearts or lives. Speed rounds are optional, and beginners can always switch the timer off.
        </p>
      </ScreenState>
    </>
  );
}

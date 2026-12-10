import type { Metadata } from "next";
import Link from "next/link";
import { Gamepad2, RotateCcw, Timer, Zap } from "lucide-react";
import { games, labs } from "@/data/library";
import { skillScores } from "@/data/learner";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader, SectionTitle, TextLink } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";
import { GlowIcon, type GlowTone } from "@/components/art/objects";
import { labVisual } from "@/components/art/skill-icons";

export const metadata: Metadata = { title: "Practice" };

const gameTones: GlowTone[] = ["violet", "blue", "pink", "green", "orange", "cyan", "red", "teal", "gold"];

export default function PracticePage() {
  const due = labs.reduce((a, l) => a + l.due, 0);
  return (
    <>
      <PageHeader title="Practice hub" description="Choose your practice area. Everything here feeds your skill scores." />
      <ScreenState
        skeleton="grid"
        empty={{ title: "Practice opens after your first lesson", body: "Labs and games use words and rules you've already met, so finish one lesson to unlock them.", action: { label: "Start lesson 1", href: "/learn" } }}
      >
        <section aria-labelledby="labs-h" className="mb-10">
          <h2 id="labs-h" className="sr-only">Skill labs</h2>
          <ul className="grid grid-cols-3 gap-3 sm:gap-4">
            {labs.map((lab) => {
              const v = labVisual[lab.id];
              const Icon = v.icon;
              return (
                <li key={lab.id}>
                  <Link
                    href={`/practice/${lab.id}`}
                    data-tilt="10"
                    className="glass group relative flex h-full flex-col items-center gap-3 rounded-lg px-2 py-5 text-center transition-all hover:-translate-y-0.5 hover:border-line-strong sm:py-7"
                  >
                    {lab.due > 0 ? (
                      <span className="absolute right-2 top-2 rounded-full bg-gold px-2 py-0.5 text-caption font-bold tabular">{lab.due}</span>
                    ) : null}
                    <GlowIcon tone={v.tone} size={64} className="transition-transform group-hover:scale-105">
                      <Icon className="size-full" aria-hidden />
                    </GlowIcon>
                    <span className="font-display text-small font-[600] leading-tight sm:text-body">
                      {lab.name.replace(" Lab", "")}
                      <span className="block font-sans text-caption font-normal text-fg-3">Lab</span>
                    </span>
                    <span className="sr-only">
                      Score {skillScores[lab.skill].score}. {lab.due} items due.
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mb-10 flex flex-col gap-4 rounded-lg border border-[rgb(255_200_60/0.35)] bg-[linear-gradient(120deg,rgb(255_190_60/0.18),rgb(255_120_60/0.08))] p-5 sm:flex-row sm:items-center">
          <GlowIcon tone="gold" size={48}>
            <RotateCcw className="size-full" aria-hidden />
          </GlowIcon>
          <div className="flex-1">
            <h2 className="font-display text-h3 font-[700]">{due} items are due across your labs</h2>
            <p className="text-small text-fg-2">A mixed review session takes them in the best order: weakest first.</p>
          </div>
          <ButtonLink href="/review">Start mixed review</ButtonLink>
        </section>

        <section aria-labelledby="games-h" className="mb-8">
          <SectionTitle id="games-h" action={<TextLink href="/challenges">Challenge modes</TextLink>}>
            Games
          </SectionTitle>
          <ul className="grid gap-3 sm:grid-cols-2">
            {games.map((g, i) => (
              <li key={g.id}>
                <Link href="/challenges" className="glass flex items-center gap-4 rounded-lg p-3.5 transition-colors hover:border-line-strong">
                  <GlowIcon tone={gameTones[i % gameTones.length]} size={46}>
                    <Gamepad2 className="size-full" aria-hidden />
                  </GlowIcon>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{g.name}</span>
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
          Games never take away lives. Speed rounds are optional, and beginners can always switch the timer off.
        </p>
      </ScreenState>
    </>
  );
}

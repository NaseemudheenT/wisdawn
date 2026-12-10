import type { Metadata } from "next";
import { CalendarDays, Ear, Gauge, GraduationCap, Lock, Mic, Sparkles, Target, Trophy, Zap } from "lucide-react";
import { DEMO_LESSON_ID } from "@/data/curriculum";
import { ButtonLink } from "@/components/ui/button";
import { Badge, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Challenges" };

const modes = [
  { icon: CalendarDays, name: "Weekly challenge", body: "Finish 5 review sessions by Sunday", reward: 60, status: "2 of 5 done" },
  { icon: Target, name: "Perfect score", body: "Finish any lesson with no mistakes", reward: 20, status: "Open" },
  { icon: Gauge, name: "Speed challenge", body: "Twenty quick questions. The timer is optional", reward: 15, status: "Open" },
  { icon: Sparkles, name: "No-hint challenge", body: "A full practice session with hints switched off", reward: 15, status: "Open" },
  { icon: Ear, name: "Listening challenge", body: "Ten clips, two plays each", reward: 15, status: "Open" },
  { icon: Mic, name: "Speaking challenge", body: "Speak for two minutes on a simple topic", reward: 20, status: "Open" },
  { icon: Trophy, name: "Mastery challenge", body: "Prove you've mastered a whole chapter", reward: 30, status: "Open" },
  { icon: GraduationCap, name: "Mixed-skill exam", body: "All eight skills in one 20-minute test", reward: 50, status: "Opens at A1" },
];

export default function ChallengesPage() {
  return (
    <>
      <PageHeader title="Challenges" description="Optional extra tests for when you want a push. Take as long as you need: nothing here is ever held against beginners." />
      <ScreenState skeleton="list">
        <section className="mb-10 overflow-hidden rounded-xl border border-line bg-surface">
          <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
            <span className="grid size-16 shrink-0 place-items-center rounded-lg bg-hl text-on-hl">
              <Zap className="size-8" aria-hidden />
            </span>
            <div className="flex-1">
              <p className="text-small font-bold text-fg-2">Today&apos;s daily challenge</p>
              <h2 className="font-display text-h2 font-[700]">Short vowel sprint</h2>
              <p className="text-fg-2">10 questions on a, e, i, o and u. About 3 minutes.</p>
            </div>
            <div className="flex flex-col items-start gap-2 sm:items-end">
              <Badge tone="quill">+25 quills</Badge>
              <ButtonLink href={`/lesson/${DEMO_LESSON_ID}`}>Start challenge</ButtonLink>
            </div>
          </div>
        </section>
        <SectionTitle>Challenge modes</SectionTitle>
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {modes.map((m) => {
            const locked = m.status.startsWith("Opens");
            return (
              <li key={m.name} className="flex items-center gap-4 px-5 py-4">
                <span className={locked ? "grid size-11 shrink-0 place-items-center rounded-md bg-muted text-fg-3" : "grid size-11 shrink-0 place-items-center rounded-md bg-ink-soft text-ink-soft-fg"}>
                  {locked ? <Lock className="size-5" aria-hidden /> : <m.icon className="size-5" aria-hidden />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{m.name}</span>
                  <span className="block text-small text-fg-2">{m.body}</span>
                </span>
                <span className="hidden text-small text-fg-3 sm:block">{m.status}</span>
                {locked ? null : (
                  <ButtonLink href={`/lesson/${DEMO_LESSON_ID}`} size="sm" variant="secondary">
                    Start
                  </ButtonLink>
                )}
              </li>
            );
          })}
        </ul>
      </ScreenState>
    </>
  );
}

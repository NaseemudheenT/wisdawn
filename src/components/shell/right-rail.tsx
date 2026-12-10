import Link from "next/link";
import { Check, Trophy } from "lucide-react";
import { learner, weekActivity } from "@/data/learner";
import { dailyMissions, league } from "@/data/gamification";
import { Card, ProgressBar, ProgressRing, TextLink } from "@/components/ui/primitives";
import { ordinal } from "@/lib/format";
import { StatPills } from "./app-shell";

/** Desktop right rail: today's goal, streak week, quests and league. */
export function RightRail() {
  const me = league.standings.find((s) => s.you);
  return (
    <div className="sticky top-10 flex flex-col gap-4">
      <StatPills className="justify-between rounded-full border border-line bg-surface px-2 py-1" />

      <Card className="p-5">
        <div className="flex items-center gap-4">
          <ProgressRing value={learner.xpToday} max={learner.dailyGoalXp} size={64} stroke={7} label="Daily goal progress" color="var(--hl-strong)">
            <span className="font-display text-small font-[750] tabular">
              {Math.round((learner.xpToday / learner.dailyGoalXp) * 100)}%
            </span>
          </ProgressRing>
          <div>
            <h2 className="font-display text-h3 font-[700]">Daily goal</h2>
            <p className="text-small text-fg-2 tabular">
              {learner.xpToday} of {learner.dailyGoalXp} XP. About one more lesson.
            </p>
          </div>
        </div>
        <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label="This week">
          {weekActivity.map((d, i) => (
            <li key={d.day} className="flex flex-col items-center gap-1.5">
              <span
                className={
                  d.met
                    ? "grid size-8 place-items-center rounded-full bg-flame text-white"
                    : i === weekActivity.length - 1
                      ? "grid size-8 place-items-center rounded-full border-2 border-dashed border-flame text-flame"
                      : "grid size-8 place-items-center rounded-full bg-subtle text-fg-3"
                }
                aria-label={`${d.day}: ${d.met ? "goal met" : "goal not met"}`}
              >
                {d.met ? <Check className="size-4" strokeWidth={3} aria-hidden /> : null}
              </span>
              <span className="text-caption font-semibold text-fg-3">{d.day.slice(0, 2)}</span>
            </li>
          ))}
        </ol>
      </Card>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-h3 font-[700]">Daily quests</h2>
          <TextLink href="/quests">See all</TextLink>
        </div>
        <ul className="space-y-4">
          {dailyMissions.slice(0, 3).map((m) => (
            <li key={m.id}>
              <div className="mb-1.5 flex items-baseline justify-between gap-2 text-small">
                <span className="font-semibold">{m.title}</span>
                <span className="text-fg-3 tabular">
                  {m.progress}/{m.target}
                </span>
              </div>
              <ProgressBar value={m.progress} max={m.target} tone={m.progress >= m.target ? "ok" : "hl"} label={m.title} />
            </li>
          ))}
        </ul>
      </Card>

      <Link href="/leagues" className="group rounded-lg border border-line bg-surface p-5 transition-colors hover:border-line-strong">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-md bg-ink-soft text-ink-soft-fg">
            <Trophy className="size-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-h3 font-[700]">{league.tier} league</h2>
            <p className="text-small text-fg-2">
              You&apos;re {ordinal(me?.rank ?? 0)} with {me?.xp} XP. Top {league.promote} move up.
            </p>
          </div>
        </div>
      </Link>

      <nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-1 px-1 text-caption font-semibold text-fg-3">
        <Link href="/settings/privacy" className="hover:text-fg">Privacy</Link>
        <Link href="/settings" className="hover:text-fg">Help</Link>
        <Link href="/design" className="hover:text-fg">Design system</Link>
        <Link href="/admin" className="hover:text-fg">Admin</Link>
      </nav>
    </div>
  );
}

import type { Metadata } from "next";
import { TrendingUp } from "lucide-react";
import { skillMeta } from "@/data/curriculum";
import { learner, skillScores, streakCalendar, weekActivity } from "@/data/learner";
import type { Skill } from "@/data/types";
import { cn } from "@/lib/cn";
import { Card, PageHeader, ProgressBar, SectionTitle } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Learning statistics" };

export default function StatsPage() {
  const maxXp = Math.max(...weekActivity.map((d) => d.xp));
  return (
    <>
      <PageHeader back={{ href: "/profile", label: "Profile" }} title="Learning statistics" description="Each skill is measured on its own, from your answers in lessons, practice and assessments." />
      <ScreenState skeleton="dashboard" empty={{ title: "Statistics appear after a few lessons", body: "We need some answers in each skill before a score means anything." }}>
        <section aria-labelledby="sk-h" className="mb-8">
          <SectionTitle id="sk-h">Skills</SectionTitle>
          <Card as="div" className="divide-y divide-line">
            {(Object.keys(skillScores) as Skill[]).map((s) => (
              <div key={s} className="grid grid-cols-[8rem_1fr_auto] items-center gap-4 px-5 py-3.5 sm:grid-cols-[9rem_1fr_6rem_7rem]">
                <span className="font-bold">{skillMeta[s].label}</span>
                <ProgressBar value={skillScores[s].score} color={skillMeta[s].color} label={`${skillMeta[s].label} score`} />
                <span className="font-display font-[750] tabular">{skillScores[s].score}</span>
                <span className="hidden items-center gap-1 text-small text-ok sm:flex">
                  <TrendingUp className="size-4" aria-hidden />+{skillScores[s].trend} in 14 days
                </span>
              </div>
            ))}
          </Card>
          <p className="mt-2 text-small text-fg-3">Scores run from 0 to 100 within your current level. Moving up a level needs the level assessment, not XP.</p>
        </section>

        <div className="mb-8 grid gap-4 sm:grid-cols-4">
          {[
            ["Accuracy", `${learner.accuracy}%`],
            ["Time this week", `${learner.minutesThisWeek} min`],
            ["Lessons done", String(learner.lessonsDone)],
            ["Review success", "91%"],
          ].map(([k, v]) => (
            <Card key={k} className="p-4">
              <p className="text-small text-fg-2">{k}</p>
              <p className="font-display text-h2 font-[750] tabular">{v}</p>
            </Card>
          ))}
        </div>

        <section aria-labelledby="wk-h" className="mb-8">
          <SectionTitle id="wk-h">This week</SectionTitle>
          <Card className="p-5">
            <ol className="grid h-44 grid-cols-7 items-end gap-3" aria-label="XP per day this week">
              {weekActivity.map((d) => (
                <li key={d.day} className="flex h-full flex-col items-center justify-end gap-1.5">
                  <span className="text-caption font-bold tabular">{d.xp}</span>
                  <span className={cn("w-full max-w-12 rounded-t-sm", d.met ? "bg-ink" : "bg-ink/35")} style={{ height: `${(d.xp / maxXp) * 100}%` }} aria-hidden />
                  <span className="text-caption font-semibold text-fg-3">{d.day}</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-small text-fg-3">Darker bars met the daily goal of {learner.dailyGoalXp} XP.</p>
          </Card>
        </section>

        <section aria-labelledby="cal-h" id="streak">
          <SectionTitle id="cal-h">December streak</SectionTitle>
          <Card className="p-5">
            <ol className="grid grid-cols-7 gap-2" aria-label="Days studied in December">
              {streakCalendar.map((d) => (
                <li
                  key={d.day}
                  className={cn(
                    "grid aspect-square place-items-center rounded-sm text-small font-bold tabular",
                    d.studied && "bg-flame text-white",
                    d.frozen && "bg-info-soft text-info",
                    !d.studied && !d.frozen && "bg-subtle text-fg-3",
                    d.today && "ring-2 ring-fg ring-offset-2 ring-offset-surface",
                  )}
                  aria-label={`${d.day} December: ${d.studied ? "studied" : d.frozen ? "streak freeze used" : "no study"}`}
                >
                  {d.day}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-small text-fg-2">
              Current streak {learner.streak} days, longest {learner.longestStreak}. A streak freeze covered 3 December.
            </p>
          </Card>
        </section>
      </ScreenState>
    </>
  );
}

import type { Metadata } from "next";
import { learner, streakCalendar, weekActivity } from "@/data/learner";
import { cn } from "@/lib/cn";
import { Card, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";
import { ProgressAnalytics } from "@/components/account/progress";

export const metadata: Metadata = { title: "Learning statistics" };

export default function StatsPage() {
  const maxXp = Math.max(...weekActivity.map((d) => d.xp));
  return (
    <>
      <PageHeader back={{ href: "/profile", label: "Profile" }} title="Progress analytics" description="Each skill is measured on its own, from your answers in lessons, practice and assessments." />
      <ScreenState skeleton="dashboard" empty={{ title: "Statistics appear after a few lessons", body: "We need some answers in each skill before a score means anything." }}>
        <div className="mb-8">
          <ProgressAnalytics />
        </div>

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
                  <span className={cn("w-full max-w-12 rounded-t-sm", d.met ? "bg-brand" : "bg-ink/35")} style={{ height: `${(d.xp / maxXp) * 100}%` }} aria-hidden />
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
                    d.studied && "bg-[linear-gradient(135deg,#ffb36b,#ff6a2b)] text-white shadow-[0_0_12px_rgb(255_120_50/0.45)]",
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

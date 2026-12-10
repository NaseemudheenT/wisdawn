import type { Metadata } from "next";
import { Check, Feather } from "lucide-react";
import { dailyMissions, weeklyMissions, type Mission } from "@/data/gamification";
import { Badge, PageHeader, ProgressBar, SectionTitle } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Quests" };

function MissionRow({ m }: { m: Mission }) {
  const done = m.progress >= m.target;
  return (
    <li className="flex items-center gap-4 px-5 py-4">
      <span className={done ? "grid size-10 shrink-0 place-items-center rounded-full bg-ok-strong text-white dark:text-canvas" : "grid size-10 shrink-0 place-items-center rounded-full bg-subtle font-display text-small font-[750] text-fg-2 tabular"}>
        {done ? <Check className="size-5" strokeWidth={3} aria-label="Complete" /> : `${Math.round((m.progress / m.target) * 100)}%`}
      </span>
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <span className="font-bold">{m.title}</span>
          <span className="shrink-0 text-small text-fg-3 tabular">
            {m.progress}/{m.target}
            {m.unit ? ` ${m.unit}` : ""}
          </span>
        </div>
        <ProgressBar value={m.progress} max={m.target} tone={done ? "ok" : "hl"} label={m.title} />
      </div>
      <Badge tone={done ? "ok" : "quill"} icon={<Feather aria-hidden />}>
        {m.reward}
      </Badge>
    </li>
  );
}

export default function QuestsPage() {
  return (
    <>
      <PageHeader title="Quests" description="Missions chosen from what you need most this week. Rewards arrive the moment a quest is complete." />
      <ScreenState skeleton="list" empty={{ title: "No quests right now", body: "New daily quests appear at midnight in your time zone." }}>
        <section aria-labelledby="dq" className="mb-8">
          <SectionTitle id="dq" action={<span className="text-small text-fg-3">Resets at midnight</span>}>
            Daily quests
          </SectionTitle>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {dailyMissions.map((m) => (
              <MissionRow key={m.id} m={m} />
            ))}
          </ul>
        </section>
        <section aria-labelledby="wq">
          <SectionTitle id="wq" action={<span className="text-small text-fg-3">Ends Sunday</span>}>
            Weekly quests
          </SectionTitle>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {weeklyMissions.map((m) => (
              <MissionRow key={m.id} m={m} />
            ))}
          </ul>
        </section>
      </ScreenState>
    </>
  );
}

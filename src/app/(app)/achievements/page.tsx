import type { Metadata } from "next";
import { Feather, Medal } from "lucide-react";
import { achievements } from "@/data/gamification";
import { Badge, PageHeader, ProgressBar } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Achievements" };

export default function AchievementsPage() {
  const earned = achievements.filter((a) => a.earned).length;
  const cats = Array.from(new Set(achievements.map((a) => a.category)));
  return (
    <>
      <PageHeader title="Achievements" description={`${earned} of ${achievements.length} earned. Each one marks something you can now actually do.`} />
      <ScreenState skeleton="grid" empty={{ title: "Your first achievement is one lesson away", body: "Finish a lesson to earn “First page”.", action: { label: "Start learning", href: "/learn" } }}>
        <div className="flex flex-col gap-8">
          {cats.map((c) => (
            <section key={c} aria-labelledby={`c-${c}`}>
              <h2 id={`c-${c}`} className="mb-3 font-display text-h3 font-[700]">
                {c}
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {achievements
                  .filter((a) => a.category === c)
                  .map((a) => (
                    <li key={a.id} className={a.earned ? "flex gap-4 rounded-lg border border-line bg-surface p-4" : "flex gap-4 rounded-lg border border-dashed border-line-strong p-4"}>
                      <span className={a.earned ? "grid size-14 shrink-0 place-items-center rounded-[30%] bg-hl text-on-hl" : "grid size-14 shrink-0 place-items-center rounded-[30%] bg-muted text-fg-3"}>
                        <Medal className="size-7" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold">{a.name}</p>
                          <Badge tone="quill" icon={<Feather aria-hidden />}>{a.reward}</Badge>
                        </div>
                        <p className="text-small text-fg-2">{a.earned ? a.description : a.criteria}</p>
                        {a.earned ? (
                          <p className="mt-2 text-caption font-semibold text-ok">Earned {a.earned}</p>
                        ) : (
                          <div className="mt-2 flex items-center gap-3">
                            <ProgressBar value={a.progress} max={a.target} size="sm" label={`${a.name} progress`} />
                            <span className="shrink-0 text-caption text-fg-3 tabular">{a.progress}/{a.target}</span>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </ScreenState>
    </>
  );
}

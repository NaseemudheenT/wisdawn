import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUp, EyeOff } from "lucide-react";
import { league, leagueTiers } from "@/data/gamification";
import { cn } from "@/lib/cn";
import { PageHeader } from "@/components/ui/primitives";
import { LeagueRow } from "@/components/gamify/interactive";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Leagues" };

export default function LeaguesPage() {
  const rows = league.standings;
  return (
    <>
      <PageHeader title={`${league.tier} league`} description={`Weekly XP among ${league.size} learners at a similar pace. Ends in ${league.endsIn}.`} />
      <ScreenState skeleton="list" locked={{ title: "Leagues open after your first lesson", body: "Finish one lesson to join this week's league. You can also turn leagues off.", action: { label: "Start learning", href: "/learn" } }}>
        <ol className="mb-8 flex gap-2 overflow-x-auto pb-1 scrollbar-none" aria-label="League tiers">
          {leagueTiers.map((t, i) => (
            <li
              key={t}
              aria-current={i === league.tierIndex ? "true" : undefined}
              className={cn(
                "flex h-10 shrink-0 items-center rounded-full px-4 text-small font-bold",
                i === league.tierIndex ? "bg-ink text-on-ink" : i < league.tierIndex ? "bg-ink-soft text-ink-soft-fg" : "bg-subtle text-fg-3",
              )}
            >
              {t}
            </li>
          ))}
        </ol>
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <ol className="divide-y divide-line">
            {rows.map((r) => (
              <LeagueRow key={r.rank} {...r} zone={r.rank <= league.promote ? "up" : r.rank > league.size - league.demote ? "down" : "stay"} />
            ))}
          </ol>
          <p className="flex items-center gap-2 border-t border-line bg-ok-soft/60 px-4 py-2.5 text-small font-semibold text-ok">
            <ArrowUp className="size-4" aria-hidden /> Top {league.promote} move up to Marker
          </p>
          <p className="flex items-center gap-2 border-t border-line bg-bad-soft/50 px-4 py-2.5 text-small font-semibold text-bad">
            <ArrowDown className="size-4" aria-hidden /> Bottom {league.demote} move down to Pencil (positions 26 to 30, not shown)
          </p>
        </div>
        <div className="mt-6 grid gap-2 text-small text-fg-2">
          <p>XP in leagues only counts from lessons, practice and reviews. Repeating a mastered lesson earns less, and unusual activity is checked before rewards.</p>
          <p className="flex items-center gap-2">
            <EyeOff className="size-4" aria-hidden /> Prefer to study privately?{" "}
            <Link href="/settings/privacy" className="font-bold text-ink hover:underline">Leave leagues</Link>
          </p>
        </div>
      </ScreenState>
    </>
  );
}

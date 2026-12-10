import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUp, EyeOff } from "lucide-react";
import { league, leagueTiers } from "@/data/gamification";
import { cn } from "@/lib/cn";
import { PageHeader } from "@/components/ui/primitives";
import { Leaderboard } from "@/components/gamify/leaderboard";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Leaderboard" };

export default function LeaguesPage() {
  return (
    <>
      <PageHeader title="Leaderboard" description={`${league.tier} league: ${league.size} learners at a similar pace. This week ends in ${league.endsIn}.`} />
      <ScreenState skeleton="list" locked={{ title: "Leagues open after your first lesson", body: "Finish one lesson to join this week's league. You can also turn leagues off.", action: { label: "Start learning", href: "/learn" } }}>
        <ol className="mb-6 flex gap-2 overflow-x-auto pb-1 scrollbar-none" aria-label="League tiers">
          {leagueTiers.map((t, i) => (
            <li key={t} aria-current={i === league.tierIndex ? "true" : undefined} className={cn("flex h-9 shrink-0 items-center rounded-full px-4 text-small font-bold", i === league.tierIndex ? "bg-gold" : i < league.tierIndex ? "bg-ink-soft text-ink-soft-fg" : "bg-subtle text-fg-3")}>
              {t}
            </li>
          ))}
        </ol>
        <Leaderboard />
        <div className="mt-5 grid gap-2 text-small">
          <p className="flex items-center gap-2 font-semibold text-ok"><ArrowUp className="size-4" aria-hidden /> Top {league.promote} move up to Marker on Sunday</p>
          <p className="flex items-center gap-2 font-semibold text-bad"><ArrowDown className="size-4" aria-hidden /> Bottom {league.demote} move down to Pencil</p>
          <p className="text-fg-2">League XP only counts from lessons, practice and reviews. Repeating a mastered lesson earns less, and unusual activity is checked before rewards.</p>
          <p className="flex items-center gap-2 text-fg-2">
            <EyeOff className="size-4" aria-hidden /> Prefer to study privately? <Link href="/settings/privacy" className="font-bold text-ink hover:underline">Leave leagues</Link>
          </p>
        </div>
      </ScreenState>
    </>
  );
}

import type { Metadata } from "next";
import { Flame } from "lucide-react";
import { friends } from "@/data/gamification";
import { Avatar, LevelBadge, levelIdFromCode, PageHeader } from "@/components/ui/primitives";
import { FriendsPanel } from "@/components/gamify/interactive";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Friends" };

export default function FriendsPage() {
  return (
    <>
      <PageHeader title="Friends" description="Study alongside people you know. Only what you choose to share is visible to them." />
      <ScreenState skeleton="list" empty={{ title: "Learning is easier together", body: "Invite a friend to compare streaks and send each other challenges." }}>
        <FriendsPanel />
        <h2 className="mb-3 font-display text-h3 font-[700]">Your friends</h2>
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {friends.map((f) => (
            <li key={f.name} className="flex items-center gap-4 px-5 py-4">
              <Avatar initials={f.initials} name={f.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{f.name}</p>
                <p className="text-small text-fg-2">{f.status}</p>
              </div>
              <span className="hidden items-center gap-1 font-display font-[700] text-flame sm:flex tabular">
                <Flame className="size-4" fill="currentColor" aria-hidden /> {f.streak}
              </span>
              <LevelBadge level={levelIdFromCode(f.level)} code={f.level} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-small text-fg-3">To block or report someone, open their profile. Blocked people can&apos;t see you or send challenges.</p>
      </ScreenState>
    </>
  );
}

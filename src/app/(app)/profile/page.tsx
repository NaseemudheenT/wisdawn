import type { Metadata } from "next";
import Link from "next/link";
import { BookA, CalendarDays, Flame, Highlighter, Medal, Settings, Trophy } from "lucide-react";
import { learner } from "@/data/learner";
import { achievements, friends } from "@/data/gamification";
import { ButtonLink } from "@/components/ui/button";
import { Avatar, Card, LevelBadge, RowLink, SectionTitle, Stat, TextLink } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  const earned = achievements.filter((a) => a.earned);
  return (
    <ScreenState skeleton="dashboard">
      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center">
        <Avatar initials={learner.initials} name={learner.name} size={88} />
        <div className="flex-1">
          <h1 className="font-display text-h1 font-[750] sm:text-display">{learner.name}</h1>
          <p className="text-fg-2">
            @{learner.handle}, learning since {learner.joined}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <LevelBadge level="pre-a1" />
            <span className="text-small text-fg-2">{friends.length} friends</span>
          </div>
        </div>
        <ButtonLink href="/settings" variant="secondary" icon={<Settings aria-hidden />}>
          Edit profile
        </ButtonLink>
      </header>

      <section aria-label="Statistics" className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4"><Stat tone="flame" icon={<Flame aria-hidden />} value={learner.streak} label="Day streak" /></Card>
        <Card className="p-4"><Stat tone="hl" icon={<Highlighter aria-hidden />} value={learner.totalXp.toLocaleString("en-GB")} label="Total XP" /></Card>
        <Card className="p-4"><Stat tone="ink" icon={<BookA aria-hidden />} value={learner.wordsLearned} label="Words learned" /></Card>
        <Card className="p-4"><Stat tone="quill" icon={<Trophy aria-hidden />} value={learner.leagueTier} label="Current league" /></Card>
      </section>

      <section aria-labelledby="ach-h" className="mb-8">
        <SectionTitle id="ach-h" action={<TextLink href="/achievements">See all</TextLink>}>
          Achievements
        </SectionTitle>
        <ul className="grid grid-cols-3 gap-3">
          {earned.map((a) => (
            <li key={a.id} className="flex flex-col items-center rounded-lg border border-line bg-surface p-4 text-center">
              <span className="grid size-12 place-items-center rounded-[30%] bg-hl text-on-hl">
                <Medal className="size-6" aria-hidden />
              </span>
              <span className="mt-2 text-small font-bold">{a.name}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-2">
        <RowLink href="/profile/stats" icon={<CalendarDays className="size-5 text-ink" aria-hidden />} title="Learning statistics" description="Skills, accuracy, time and streak calendar" className="border border-line bg-surface" />
        <RowLink href="/profile/history" icon={<BookA className="size-5 text-ink" aria-hidden />} title="Course history" description={`${learner.lessonsDone} lessons completed`} className="border border-line bg-surface" />
        <RowLink href="/certificates" icon={<Medal className="size-5 text-ink" aria-hidden />} title="Certificates" description="Pre-A1 in progress" className="border border-line bg-surface" />
      </div>
      <p className="mt-6 text-small text-fg-3">
        Others see your name, level and achievements. Change this in <Link href="/settings/privacy" className="font-bold text-ink hover:underline">Privacy</Link>.
      </p>
    </ScreenState>
  );
}

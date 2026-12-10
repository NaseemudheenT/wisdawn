import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenText, Clock } from "lucide-react";
import { stories } from "@/data/library";
import { LevelBadge, levelIdFromCode, PageHeader } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Stories" };

export default function StoriesPage() {
  return (
    <>
      <PageHeader title="Stories" description="Original graded stories with audio. Every hard word has a meaning one tap away." />
      <ScreenState skeleton="grid" empty={{ title: "No stories at your level yet", body: "Stories open as you learn the words they use. Finish Unit 2 to unlock the first one." }}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {stories.map((s) => (
            <li key={s.id}>
              <Link href={`/stories/${s.id}`} className="group flex h-full flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-line-strong">
                <div className="flex items-center justify-between">
                  <LevelBadge level={levelIdFromCode(s.level)} code={s.level} />
                  <span className="flex items-center gap-1 text-caption font-semibold text-fg-3">
                    <Clock className="size-3.5" aria-hidden /> {s.minutes} min, {s.words} words
                  </span>
                </div>
                <h2 className="mt-4 font-display text-h2 font-[700]">{s.title}</h2>
                <p className="mt-1 flex-1 text-fg-2">{s.summary}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-small font-bold text-ink">
                  <BookOpenText className="size-4" aria-hidden /> Read
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </ScreenState>
    </>
  );
}

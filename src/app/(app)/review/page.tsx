import type { Metadata } from "next";
import { BookA, Layers, NotebookPen, SpellCheck, Volume2 } from "lucide-react";
import { DEMO_LESSON_ID } from "@/data/curriculum";
import { ButtonLink } from "@/components/ui/button";
import { Card, PageHeader, RowLink, SectionTitle } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Review" };

const upcoming = [
  { day: "Today", n: 17 },
  { day: "Thu", n: 9 },
  { day: "Fri", n: 14 },
  { day: "Sat", n: 4 },
  { day: "Sun", n: 11 },
  { day: "Mon", n: 6 },
  { day: "Tue", n: 8 },
];

export default function ReviewPage() {
  const max = Math.max(...upcoming.map((u) => u.n));
  return (
    <>
      <PageHeader title="Review" description="Spaced review brings things back just before you'd forget them, so each review takes less effort than the last." />
      <ScreenState
        skeleton="dashboard"
        empty={{ title: "Nothing to review today", body: "You're up to date. New items join your review list as you finish lessons.", action: { label: "Continue your course", href: "/learn" } }}
      >
        <Card className="mb-8 p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex-1">
              <p className="font-display text-[3.5rem] font-[800] leading-none tracking-[-0.04em] tabular">17</p>
              <p className="mt-1 font-bold">items due today</p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-small text-fg-2">
                <li className="flex items-center gap-1.5"><BookA className="size-4 text-ink" aria-hidden /> 12 words</li>
                <li className="flex items-center gap-1.5"><Volume2 className="size-4 text-ink" aria-hidden /> 3 sounds</li>
                <li className="flex items-center gap-1.5"><SpellCheck className="size-4 text-ink" aria-hidden /> 2 rules</li>
              </ul>
            </div>
            <ButtonLink href={`/lesson/${DEMO_LESSON_ID}`} size="lg">
              Start review, about 6 min
            </ButtonLink>
          </div>
        </Card>

        <section aria-labelledby="sched-h" className="mb-8">
          <SectionTitle id="sched-h">Coming up</SectionTitle>
          <Card className="p-5">
            <ol className="grid h-40 grid-cols-7 items-end gap-2" aria-label="Items due over the next 7 days">
              {upcoming.map((u, i) => (
                <li key={u.day} className="flex h-full flex-col items-center justify-end gap-1.5">
                  <span className="text-caption font-bold tabular">{u.n}</span>
                  <span
                    className={i === 0 ? "w-full max-w-10 rounded-t-sm bg-hl-strong" : "w-full max-w-10 rounded-t-sm bg-ink/70"}
                    style={{ height: `${(u.n / max) * 100}%` }}
                    aria-hidden
                  />
                  <span className="text-caption font-semibold text-fg-3">{u.day}</span>
                </li>
              ))}
            </ol>
          </Card>
        </section>

        <section aria-labelledby="re-h" className="mb-8">
          <SectionTitle id="re-h">Check again</SectionTitle>
          <p className="mb-3 text-small text-fg-2">Topics you mastered a while ago. A quick check confirms they&apos;ve stuck.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {["Letters A to E", "Uppercase and lowercase", "The five vowel letters"].map((t) => (
              <li key={t}>
                <RowLink href={`/lesson/${DEMO_LESSON_ID}`} title={t} description="Mastered 2 weeks ago, 3-minute check" className="border border-line bg-surface" />
              </li>
            ))}
          </ul>
        </section>

        <div className="grid gap-2 sm:grid-cols-2">
          <RowLink href="/mistakes" icon={<NotebookPen className="size-5 text-ink" aria-hidden />} title="Mistake notebook" description="5 mistakes to fix" className="border border-line bg-surface" />
          <RowLink href="/flashcards" icon={<Layers className="size-5 text-ink" aria-hidden />} title="Flashcards" description="4 decks" className="border border-line bg-surface" />
        </div>
      </ScreenState>
    </>
  );
}

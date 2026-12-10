import type { Metadata } from "next";
import { flashcardDecks } from "@/data/library";
import { Badge, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { FlashcardSession } from "@/components/library/interactive";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Flashcards" };

export default function FlashcardsPage() {
  return (
    <>
      <PageHeader title="Flashcards" description="Say the meaning out loud before you flip. Your rating decides when each card comes back." />
      <ScreenState skeleton="grid" empty={{ title: "No cards yet", body: "Save words from lessons or the dictionary to build your first deck.", action: { label: "Open the dictionary", href: "/dictionary" } }}>
        <ul className="mb-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {flashcardDecks.map((d, i) => (
            <li key={d.id} className={i === 2 ? "rounded-lg border-2 border-ink bg-surface p-4" : "rounded-lg border border-line bg-surface p-4"}>
              <p className="font-bold">{d.name}</p>
              <p className="text-small text-fg-2">{d.count} cards</p>
              <Badge className="mt-3" tone={i === 0 ? "hl" : "neutral"}>
                {d.kind}
              </Badge>
            </li>
          ))}
        </ul>
        <SectionTitle>My saved words</SectionTitle>
        <FlashcardSession />
      </ScreenState>
    </>
  );
}

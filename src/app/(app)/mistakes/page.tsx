import type { Metadata } from "next";
import { DEMO_LESSON_ID } from "@/data/curriculum";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/primitives";
import { MistakeList } from "@/components/library/interactive";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Mistake notebook" };

export default function MistakesPage() {
  return (
    <>
      <PageHeader
        title="Mistake notebook"
        description="Every wrong answer, with the right one and why. Mistakes leave this list once you get them right twice in a row."
        actions={<ButtonLink href={`/lesson/${DEMO_LESSON_ID}`}>Practise these</ButtonLink>}
      />
      <ScreenState skeleton="list" empty={{ title: "No mistakes to fix", body: "When you get something wrong, it lands here with an explanation so you can come back to it." }}>
        <MistakeList />
      </ScreenState>
    </>
  );
}

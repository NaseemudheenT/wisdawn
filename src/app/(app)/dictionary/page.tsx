import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { Dictionary } from "@/components/library/interactive";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Dictionary" };

export default function DictionaryPage() {
  return (
    <>
      <PageHeader title="Dictionary" description="Meanings in plain English, British and American pronunciation, and real examples." />
      <ScreenState skeleton="detail" empty={{ title: "No results", body: "Check the spelling, or try the base form of the word (run, not running)." }}>
        <Dictionary />
      </ScreenState>
    </>
  );
}

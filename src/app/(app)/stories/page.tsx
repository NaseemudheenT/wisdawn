import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { StoryShelf } from "@/components/library/story-shelf";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Stories and reading" };

export default function StoriesPage() {
  return (
    <>
      <PageHeader title="Stories and reading" description="Short stories with audio. Tap any word." />
      <ScreenState skeleton="grid" empty={{ title: "No stories at your level yet", body: "Stories open as you learn the words they use. Finish Unit 2 to unlock the first one." }}>
        <StoryShelf />
      </ScreenState>
    </>
  );
}

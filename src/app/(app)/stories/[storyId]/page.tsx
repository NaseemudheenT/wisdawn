import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { stories } from "@/data/library";
import { LevelBadge, levelIdFromCode, PageHeader } from "@/components/ui/primitives";
import { EmptyState } from "@/components/ui/states";
import { StoryReader } from "@/components/library/interactive";
import { ScreenState } from "@/components/shell/preview";

export function generateStaticParams() {
  return stories.map((s) => ({ storyId: s.id }));
}

export const metadata: Metadata = { title: "Story" };

export default async function StoryPage({ params }: PageProps<"/stories/[storyId]">) {
  const { storyId } = await params;
  const story = stories.find((s) => s.id === storyId);
  if (!story) notFound();
  return (
    <>
      <PageHeader
        back={{ href: "/stories", label: "Stories" }}
        title={story.title}
        description={story.summary}
        actions={<LevelBadge level={levelIdFromCode(story.level)} code={story.level} />}
      />
      <ScreenState skeleton="detail">
        {story.paragraphs.length ? (
          <StoryReader storyId={story.id} />
        ) : (
          <EmptyState
            title="This story is still being written"
            body="Its outline is ready and the full text, audio and questions are added with the curriculum content in Phase 04."
            action={{ label: "Read “Ben's first day”", href: "/stories/bens-first-day" }}
          />
        )}
      </ScreenState>
    </>
  );
}

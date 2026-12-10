import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allLessons, DEMO_LESSON_ID } from "@/data/curriculum";
import { getLessonContent } from "@/data/lessons";
import { LessonPlayer } from "@/components/lesson/player";
import { LockedState } from "@/components/ui/states";

export function generateStaticParams() {
  return allLessons().map((l) => ({ lessonId: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/lesson/[lessonId]">): Promise<Metadata> {
  const { lessonId } = await params;
  const ref = allLessons().find((l) => l.id === lessonId);
  return { title: ref?.title ?? "Lesson" };
}

export default async function LessonPage({ params }: PageProps<"/lesson/[lessonId]">) {
  const { lessonId } = await params;
  const ref = allLessons().find((l) => l.id === lessonId);
  if (!ref) notFound();

  if (ref.status === "locked") {
    return (
      <main id="main" className="mx-auto grid min-h-dvh max-w-xl place-items-center px-5">
        <LockedState
          className="w-full"
          title={`“${ref.title}” is locked`}
          body="Lessons open in order, so each one builds on what you already know."
          requirement={`Finish the lessons before it in Unit ${ref.unit.number}: ${ref.unit.title}`}
          action={{ label: "Go to your current lesson", href: `/lesson/${DEMO_LESSON_ID}` }}
        />
      </main>
    );
  }

  return <LessonPlayer lesson={{ ...getLessonContent(lessonId), title: ref.title }} />;
}

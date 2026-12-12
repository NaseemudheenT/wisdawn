import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLessonContent } from "@/data/lessons";
import { course } from "@/lib/progress";
import { LessonGate } from "@/components/lesson/gate";

export function generateStaticParams() {
  return course.filter((l) => l.ready).map((l) => ({ lessonId: l.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/lesson/[lessonId]">): Promise<Metadata> {
  const { lessonId } = await params;
  return { title: course.find((l) => l.id === lessonId)?.title ?? "Lesson" };
}

export default async function LessonPage({
  params,
}: PageProps<"/lesson/[lessonId]">) {
  const { lessonId } = await params;
  const ref = course.find((l) => l.id === lessonId);
  const lesson = getLessonContent(lessonId);
  if (!ref || !lesson) notFound();
  return (
    <LessonGate
      lesson={lesson}
      unitLabel={`Unit ${ref.unit.number}: ${ref.unit.title}`}
    />
  );
}

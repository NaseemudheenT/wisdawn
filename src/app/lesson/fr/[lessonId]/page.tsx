import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { frenchCourse, getFrenchLesson } from "@/data/french";
import { FrenchGate } from "@/components/french/french-gate";

export function generateStaticParams() {
  return frenchCourse.map((l) => ({ lessonId: l.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/lesson/fr/[lessonId]">): Promise<Metadata> {
  const { lessonId } = await params;
  const ref = frenchCourse.find((l) => l.id === lessonId);
  return {
    title: ref
      ? `French: ${ref.kind === "exam" ? `Unit ${ref.unit} review` : ref.title}`
      : "French lesson",
  };
}

export default async function FrenchLessonPage({
  params,
}: PageProps<"/lesson/fr/[lessonId]">) {
  const { lessonId } = await params;
  const ref = frenchCourse.find((l) => l.id === lessonId);
  const lesson = getFrenchLesson(lessonId);
  if (!ref || !lesson) notFound();
  return (
    <FrenchGate
      lesson={lesson}
      unitLabel={`Unit ${ref.unit}: ${ref.unitTitle}`}
    />
  );
}

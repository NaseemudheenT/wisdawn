import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allSubjectLessons } from "@/data/subjects";
import { SubjectLessonView } from "@/components/subjects/subject-lesson";

export function generateStaticParams() {
  return allSubjectLessons().map(({ subject, lesson }) => ({ id: subject.id, lesson: lesson.id }));
}

export async function generateMetadata({ params }: PageProps<"/subjects/[id]/[lesson]">): Promise<Metadata> {
  const { lesson } = await params;
  return { title: allSubjectLessons().find((x) => x.lesson.id === lesson)?.lesson.title ?? "Lesson" };
}

export default async function SubjectLessonPage({ params }: PageProps<"/subjects/[id]/[lesson]">) {
  const { id, lesson } = await params;
  if (!allSubjectLessons().some((x) => x.subject.id === id && x.lesson.id === lesson)) notFound();
  return <SubjectLessonView subjectId={id} lessonId={lesson} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { shortCourses } from "@/data/short-courses";
import { CourseGate } from "./course-gate";

type Props = { params: Promise<{ lessonId: string }> };

/** The lesson page of a short course (/lesson/<key>/<id>), shared by French, Spanish and Coding. */
export function lessonRoute(key: string) {
  const c = shortCourses[key];
  return {
    generateStaticParams: () => c.list.map((l) => ({ lessonId: l.id })),
    generateMetadata: async ({ params }: Props): Promise<Metadata> => {
      const { lessonId } = await params;
      const ref = c.list.find((l) => l.id === lessonId);
      return {
        title: ref
          ? `${c.name}: ${ref.kind === "exam" ? `Unit ${ref.unit} review` : ref.title}`
          : `${c.name} lesson`,
      };
    },
    Page: async function CourseLessonPage({ params }: Props) {
      const { lessonId } = await params;
      const ref = c.list.find((l) => l.id === lessonId);
      if (!ref || !c.get(lessonId)) notFound();
      return (
        <CourseGate
          courseKey={key}
          lessonId={lessonId}
          unitLabel={`Unit ${ref.unit}: ${ref.unitTitle}`}
        />
      );
    },
  };
}

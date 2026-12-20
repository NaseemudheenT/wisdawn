import type { Metadata } from "next";
import { CoursesHall } from "@/components/courses/courses-hall";
import { Catalogue } from "@/components/courses/catalogue";

export const metadata: Metadata = { title: "Courses" };

export default function CoursesPage() {
  return (
    <div className="grid gap-12">
      <CoursesHall />
      <Catalogue />
    </div>
  );
}

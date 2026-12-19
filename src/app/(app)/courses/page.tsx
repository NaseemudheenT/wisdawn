import type { Metadata } from "next";
import { CoursesHall } from "@/components/courses/courses-hall";

export const metadata: Metadata = { title: "Courses" };

export default function CoursesPage() {
  return <CoursesHall />;
}

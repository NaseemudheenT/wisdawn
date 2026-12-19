import type { Metadata } from "next";
import { SubjectsHall } from "@/components/subjects/subjects-hall";

export const metadata: Metadata = { title: "Subjects" };

export default function SubjectsPage() {
  return <SubjectsHall />;
}

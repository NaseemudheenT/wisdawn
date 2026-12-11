import type { Metadata } from "next";
import { PracticeSession } from "@/components/lesson/practice";

export const metadata: Metadata = { title: "Practice session" };

export default function PracticePage() {
  return <PracticeSession />;
}

import type { Metadata } from "next";
import { LearnView } from "@/components/learn/course-path";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  return <LearnView />;
}

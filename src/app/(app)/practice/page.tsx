import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { PracticeHub } from "@/components/learn/practice-hub";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  return (
    <>
      <PageHeader title="Practice" />
      <PracticeHub />
    </>
  );
}

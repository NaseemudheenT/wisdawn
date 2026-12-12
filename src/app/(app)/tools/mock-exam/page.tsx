import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { MockExam } from "@/components/tools/tests";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Mock exam" };

export default function MockExamPage() {
  return (
    <>
      <PageHeader title="Mock exam" description="30 questions, 20 minutes, a score for each unit." />
      <ClientOnly>
        <MockExam />
      </ClientOnly>
    </>
  );
}

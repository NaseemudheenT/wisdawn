import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { MockExam } from "@/components/tools/tests";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Mock exam" };

export default function MockExamPage() {
  return (
    <>
      <PageHeader title="Mock exam" description="A timed practice exam for a whole level: 30 questions in 20 minutes, with a score for every unit." />
      <ClientOnly>
        <MockExam />
      </ClientOnly>
    </>
  );
}

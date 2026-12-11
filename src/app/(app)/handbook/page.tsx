import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { Handbook } from "@/components/tools/handbook";

export const metadata: Metadata = { title: "Lesson handbook" };

export default function HandbookPage() {
  return (
    <>
      <PageHeader title="Lesson handbook" description="Every rule taught in your lessons, in one place. Search it before a test, or when you forget a form." />
      <Handbook />
    </>
  );
}

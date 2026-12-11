import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { SmartReview } from "@/components/tools/review";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Smart review" };

export default function ReviewPage() {
  return (
    <>
      <PageHeader title="Smart review" description="Flashcards of your mistakes and your words. Each card comes back just before you would forget it." />
      <ClientOnly>
        <SmartReview />
      </ClientOnly>
    </>
  );
}

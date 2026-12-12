import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { SmartReview } from "@/components/tools/review";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Smart review" };

export default function ReviewPage() {
  return (
    <>
      <PageHeader title="Smart review" description="Cards come back just before you forget." />
      <ClientOnly>
        <SmartReview />
      </ClientOnly>
    </>
  );
}

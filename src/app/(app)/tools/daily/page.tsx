import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { DailyChallenge } from "@/components/tools/tests";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Daily challenge" };

export default function DailyPage() {
  return (
    <>
      <PageHeader title="Daily challenge" description="Ten questions a day, with bonus credits." />
      <ClientOnly>
        <DailyChallenge />
      </ClientOnly>
    </>
  );
}

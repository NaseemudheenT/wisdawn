import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { LightningRound } from "@/components/tools/tests";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Lightning round" };

export default function LightningPage() {
  return (
    <>
      <PageHeader title="Lightning round" description="How many can you answer in 60 seconds? Questions come from the lessons you have finished." />
      <ClientOnly>
        <LightningRound />
      </ClientOnly>
    </>
  );
}

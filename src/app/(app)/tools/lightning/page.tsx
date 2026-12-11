import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { LightningRound } from "@/components/tools/tests";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Lightning round" };

export default function LightningPage() {
  return (
    <>
      <PageHeader title="Lightning round" description="Answer as many as you can in 60 seconds." />
      <ClientOnly>
        <LightningRound />
      </ClientOnly>
    </>
  );
}

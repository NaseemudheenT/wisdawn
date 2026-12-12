import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { MinimalPairs } from "@/components/tools/sound-tools";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Sound trainer" };

export default function PronunciationPage() {
  return (
    <>
      <PageHeader title="Sound trainer" description="Hear the difference, then say it." />
      <ClientOnly>
        <MinimalPairs />
      </ClientOnly>
    </>
  );
}

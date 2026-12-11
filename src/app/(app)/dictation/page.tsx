import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { Dictation } from "@/components/tools/sound-tools";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Dictation" };

export default function DictationPage() {
  return (
    <>
      <PageHeader title="Dictation" description="Listen to a sentence and write it down. Every word is checked, so you see exactly what you missed." />
      <ClientOnly>
        <Dictation />
      </ClientOnly>
    </>
  );
}

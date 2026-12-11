import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { MyWords } from "@/components/tools/review";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "My words" };

export default function WordsPage() {
  return (
    <>
      <PageHeader title="My words" description="Every word from your lessons and every word you saved while reading. Tap a word for its meaning." />
      <ClientOnly>
        <MyWords />
      </ClientOnly>
    </>
  );
}

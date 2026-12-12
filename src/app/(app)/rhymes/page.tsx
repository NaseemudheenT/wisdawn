import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { Rhymes } from "@/components/studio/rhymes";

export const metadata: Metadata = { title: "Rhymes" };

export default function RhymesPage() {
  return (
    <>
      <PageHeader title="Rhymes" description="Sing along: every word lights up as you sing." />
      <Rhymes />
    </>
  );
}

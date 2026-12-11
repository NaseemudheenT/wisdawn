import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { Studio } from "@/components/studio/studio";

export const metadata: Metadata = { title: "Studio" };

export default function StudioPage() {
  return (
    <>
      <PageHeader title="Studio" description="Write poems, stories, journals and letters with a rhyme finder and friendly checks; relax with calm music; practise rhythm chants." />
      <Studio />
    </>
  );
}

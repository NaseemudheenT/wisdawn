import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { Studio } from "@/components/studio/studio";

export const metadata: Metadata = { title: "Studio" };

export default function StudioPage() {
  return (
    <>
      <PageHeader title="Studio" description="Write, rhyme and relax." />
      <Studio />
    </>
  );
}

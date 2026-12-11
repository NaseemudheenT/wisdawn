import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { PlacementTest } from "@/components/tools/tests";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Placement test" };

export default function PlacementPage() {
  return (
    <>
      <PageHeader title="Placement test" description="Already know some English? Answer a few questions. They get harder as you get them right, and your course starts where you belong." />
      <ClientOnly>
        <PlacementTest />
      </ClientOnly>
    </>
  );
}

import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { PlacementTest } from "@/components/tools/tests";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Placement test" };

export default function PlacementPage() {
  return (
    <>
      <PageHeader title="Placement test" description="A few questions to find your level." />
      <ClientOnly>
        <PlacementTest />
      </ClientOnly>
    </>
  );
}

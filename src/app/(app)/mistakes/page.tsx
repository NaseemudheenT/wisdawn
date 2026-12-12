import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { MistakesView } from "@/components/account/live";

export const metadata: Metadata = { title: "Mistakes" };

export default function MistakesPage() {
  return (
    <>
      <PageHeader title="Mistakes" />
      <MistakesView />
    </>
  );
}

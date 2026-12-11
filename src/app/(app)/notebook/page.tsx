import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { Notebook } from "@/components/tools/notebook";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Notebook" };

export default function NotebookPage() {
  return (
    <>
      <PageHeader title="Notebook" description="Your notes and bookmarked lessons, kept on this device." />
      <ClientOnly>
        <Notebook />
      </ClientOnly>
    </>
  );
}

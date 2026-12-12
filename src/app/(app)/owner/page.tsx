import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { OwnerConsole } from "@/components/owner/owner-console";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Owner console", robots: { index: false } };

export default function OwnerPage() {
  return (
    <>
      <PageHeader title="Owner console" description="Posters, brand and accounts." />
      <ClientOnly>
        <OwnerConsole />
      </ClientOnly>
    </>
  );
}

import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { FrenchHome } from "@/components/french/french-home";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "French" };

export default function FrenchPage() {
  return (
    <>
      <PageHeader
        title="French"
        description="Speak French from your first lesson. Four units, all set in Paris."
      />
      <ClientOnly>
        <FrenchHome />
      </ClientOnly>
    </>
  );
}

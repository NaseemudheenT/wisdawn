import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { ChessHome } from "@/components/chess/chess-home";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Chess" };

export default function ChessPage() {
  return (
    <>
      <PageHeader title="Chess" description="Learn chess from the first move, then play on the royal board." />
      <ClientOnly>
        <ChessHome />
      </ClientOnly>
    </>
  );
}

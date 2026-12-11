import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { ChessHome } from "@/components/chess/chess-home";
import { ClientOnly } from "@/components/tools/client-only";

export const metadata: Metadata = { title: "Chess" };

export default function ChessPage() {
  return (
    <>
      <PageHeader title="Chess" description="Play the computer, solve puzzles, learn the pieces." />
      <ClientOnly>
        <ChessHome />
      </ClientOnly>
    </>
  );
}

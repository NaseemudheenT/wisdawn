import type { Metadata } from "next";
import { WordMatch } from "@/components/games/word-match";

export const metadata: Metadata = { title: "Word Match" };

export default function WordMatchPage() {
  return (
    <div className="py-4">
      <WordMatch />
    </div>
  );
}

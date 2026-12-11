import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { Dictionary } from "@/components/library/dictionary";

export const metadata: Metadata = { title: "Dictionary" };

export default function DictionaryPage() {
  return (
    <>
      <PageHeader title="Dictionary" description="Look up any English word: meaning, pronunciation and examples." />
      <Dictionary />
    </>
  );
}

import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { StatsView } from "@/components/account/live";

export const metadata: Metadata = { title: "Progress" };

export default function StatsPage() {
  return (
    <>
      <PageHeader title="Progress" />
      <StatsView />
    </>
  );
}

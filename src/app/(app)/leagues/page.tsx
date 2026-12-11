import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { LeagueView } from "@/components/account/live";

export const metadata: Metadata = { title: "Leaderboard" };

export default function LeaguesPage() {
  return (
    <>
      <PageHeader title="Weekly league" />
      <LeagueView />
    </>
  );
}

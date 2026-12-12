import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { AchievementsView } from "@/components/account/live";

export const metadata: Metadata = { title: "Achievements" };

export default function AchievementsPage() {
  return (
    <>
      <PageHeader title="Achievements" />
      <AchievementsView />
    </>
  );
}

import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/primitives";
import { MissionBoard } from "@/components/gamify/missions";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Missions and rewards" };

export default function QuestsPage() {
  return (
    <>
      <PageHeader title="Missions and rewards" description="Missions are picked from what you need most. Quills arrive the moment a mission is complete." />
      <ScreenState skeleton="list" empty={{ title: "No missions right now", body: "New daily missions appear at midnight in your time zone." }}>
        <MissionBoard />
        <ButtonLink href="/rewards" size="lg" className="mt-6" iconRight={<ArrowRight aria-hidden />}>
          Spend your quills
        </ButtonLink>
      </ScreenState>
    </>
  );
}

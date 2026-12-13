import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { StatsView } from "@/components/account/live";
import { SkillsPanel } from "@/components/home/skills-panel";

export const metadata: Metadata = { title: "Progress" };

export default function StatsPage() {
  return (
    <>
      <PageHeader title="Progress" />
      <div className="mb-6">
        <SkillsPanel />
      </div>
      <StatsView />
    </>
  );
}

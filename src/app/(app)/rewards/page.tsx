import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { RewardShop } from "@/components/gamify/interactive";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Rewards" };

export default function RewardsPage() {
  return (
    <>
      <PageHeader title="Rewards" description="Spend the quills you earn by learning on streak protection and personal touches." />
      <ScreenState skeleton="grid">
        <RewardShop />
      </ScreenState>
    </>
  );
}

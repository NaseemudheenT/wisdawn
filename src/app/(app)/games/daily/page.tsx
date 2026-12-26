import type { Metadata } from "next";
import { DailyFive } from "@/components/games/daily-five";

export const metadata: Metadata = { title: "Daily Five" };

export default function DailyFivePage() {
  return (
    <div className="py-4">
      <DailyFive />
    </div>
  );
}

import type { Metadata } from "next";
import { SpeedRound } from "@/components/learn/speed-round";

export const metadata: Metadata = { title: "Speed Round" };

export default function SpeedRoundPage() {
  return (
    <div className="py-4">
      <SpeedRound />
    </div>
  );
}

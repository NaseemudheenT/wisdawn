import type { Metadata } from "next";
import { OceanExplorer } from "@/components/worlds/ocean/ocean-explorer";

export const metadata: Metadata = { title: "Ocean dive (3D)", description: "Dive from the sunlit surface to the bottom of the Challenger Deep and meet the animals of each zone." };

export default function OceanDivePage() {
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="font-display text-h1 font-[750]">Ocean dive</h1>
        <p className="text-fg-2">From the sunlit surface to the deepest point on Earth, nearly 11 km down. Tap an animal to meet it.</p>
      </header>
      <OceanExplorer />
    </div>
  );
}

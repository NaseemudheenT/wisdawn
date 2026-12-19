import type { Metadata } from "next";
import { SpaceExplorer } from "@/components/worlds/space/space-explorer";

export const metadata: Metadata = { title: "The Solar System in 3D", description: "Every planet where it really is today, with time you can speed up, the asteroid belt and facts from NASA." };

export default function SpacePage() {
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="font-display text-h1 font-[750]">The Solar System</h1>
        <p className="text-fg-2">Every planet where it really is today. Speed up time, tap a world, and see how far away it is right now.</p>
      </header>
      <SpaceExplorer />
    </div>
  );
}

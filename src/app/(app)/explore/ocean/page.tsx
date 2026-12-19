import type { Metadata } from "next";
import { OceanExplorer } from "@/components/worlds/ocean/ocean-explorer";

export const metadata: Metadata = { title: "Ocean dive (3D)" };

export default function OceanDivePage() {
  return <OceanExplorer />;
}

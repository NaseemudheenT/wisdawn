import type { Metadata } from "next";
import { WisBuddyStates } from "@/components/wis/buddy/wis-buddy-states";

export const metadata: Metadata = { title: "WIS, every state", robots: { index: false } };

export default function WisStatesPage() {
  return <WisBuddyStates />;
}

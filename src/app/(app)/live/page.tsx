import type { Metadata } from "next";
import { LiveClass } from "@/components/live/live-class";

export const metadata: Metadata = { title: "Live class" };

export default function LivePage() {
  return <LiveClass />;
}

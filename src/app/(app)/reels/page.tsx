import type { Metadata } from "next";
import { ReelsHub } from "@/components/reels/reels-hub";

export const metadata: Metadata = { title: "WisWatch" };

export default function ReelsPage() {
  return <ReelsHub />;
}

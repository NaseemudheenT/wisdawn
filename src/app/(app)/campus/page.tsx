import type { Metadata } from "next";
import { Campus } from "@/components/campus/campus";

export const metadata: Metadata = { title: "Campus" };

export default function CampusPage() {
  return <Campus />;
}

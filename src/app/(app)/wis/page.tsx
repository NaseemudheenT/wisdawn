import type { Metadata } from "next";
import { WisHome } from "@/components/wis/wis-home";

export const metadata: Metadata = { title: "Wis AI" };

export default function WisPage() {
  return <WisHome />;
}

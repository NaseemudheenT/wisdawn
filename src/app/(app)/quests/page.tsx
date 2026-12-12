import type { Metadata } from "next";
import { QuestsView } from "@/components/account/live";

export const metadata: Metadata = { title: "Missions" };

export default function QuestsPage() {
  return <QuestsView />;
}

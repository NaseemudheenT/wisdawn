import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { HistoryView } from "@/components/account/live";

export const metadata: Metadata = { title: "History" };

export default function HistoryPage() {
  return (
    <>
      <PageHeader back={{ href: "/profile", label: "Profile" }} title="History" />
      <HistoryView />
    </>
  );
}

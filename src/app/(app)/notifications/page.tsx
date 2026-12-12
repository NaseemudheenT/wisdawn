import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { NotificationsView } from "@/components/account/live";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <>
      <PageHeader title="Notifications" />
      <NotificationsView />
    </>
  );
}

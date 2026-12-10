import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { PageHeader } from "@/components/ui/primitives";
import { NotificationInbox } from "@/components/account/interactive";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <>
      <PageHeader title="Notifications" />
      <ScreenState skeleton="list" empty={{ icon: <Bell aria-hidden />, title: "No notifications", body: "Reminders, achievements and league results will appear here." }}>
        <NotificationInbox />
      </ScreenState>
    </>
  );
}

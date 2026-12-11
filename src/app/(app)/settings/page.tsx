import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { SettingsView } from "@/components/account/live";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" />
      <SettingsView />
    </>
  );
}

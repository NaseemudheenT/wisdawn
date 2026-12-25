import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { T } from "@/components/ui/t-text";
import { SettingsView } from "@/components/account/live";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title={<T k="settings.title" />} />
      <SettingsView />
    </>
  );
}

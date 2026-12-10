import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { NotebookTabs } from "@/components/library/interactive";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Notebook" };

export default function NotebookPage() {
  return (
    <>
      <PageHeader title="Notebook" description="Words, rules and notes collected as you learn, plus anything you add yourself." />
      <ScreenState skeleton="list" empty={{ title: "Your notebook is empty", body: "New words and rules from your lessons are added here automatically." }}>
        <NotebookTabs />
      </ScreenState>
    </>
  );
}

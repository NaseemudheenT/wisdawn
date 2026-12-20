import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/primitives";
import { StudyDesk } from "@/components/desk/study-desk";

export const metadata: Metadata = { title: "Study Desk" };

export default function DeskPage() {
  return (
    <>
      <div className="print:hidden">
        <PageHeader title="Study Desk" description="Homework, assignments, essays and projects from any school or university, in one calm place." />
      </div>
      <StudyDesk />
    </>
  );
}

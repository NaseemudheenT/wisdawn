import type { Metadata } from "next";
import { Plus, TriangleAlert } from "lucide-react";
import { flaggedQuestions, questionBanks } from "@/data/admin";
import { Button } from "@/components/ui/button";
import { Card, SectionTitle } from "@/components/ui/primitives";
import { AdminHeader, DataTable } from "@/components/admin/ui";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Assessments" };

export default function AssessmentsAdmin() {
  return (
    <>
      <AdminHeader title="Assessments" description="Question banks, test structures, pass marks and answer keys, with versioning." actions={<Button icon={<Plus aria-hidden />}>New question bank</Button>} />
      <ScreenState skeleton="table">
        <DataTable
          caption="Question banks"
          columns={[
            { key: "name", label: "Bank" },
            { key: "questions", label: "Questions", align: "right" },
            { key: "active", label: "Used per test" },
            { key: "pass", label: "Pass mark" },
            { key: "version", label: "Version" },
            { key: "flagged", label: "Flagged", align: "right" },
          ]}
          rows={questionBanks.map((b) => ({ ...b, flagged: b.flagged ? <span className="font-bold text-bad">{b.flagged}</span> : 0 }))}
        />
        <section aria-labelledby="fq-h" className="mt-8">
          <SectionTitle id="fq-h">Question quality review</SectionTitle>
          <div className="grid gap-3">
            {flaggedQuestions.map((f) => (
              <Card key={f.q} className="flex flex-wrap items-start gap-4 p-4">
                <TriangleAlert className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{f.q}</p>
                  <p className="text-small text-fg-2">{f.issue}</p>
                </div>
                <span className="text-small text-fg-2 tabular">{f.correct}% answer correctly</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary">Edit</Button>
                  <Button size="sm" variant="ghost">Retire</Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </ScreenState>
    </>
  );
}

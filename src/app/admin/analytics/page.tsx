import type { Metadata } from "next";
import { abandonment, hardestTopics, wrongAnswers } from "@/data/admin";
import { Card, SectionTitle } from "@/components/ui/primitives";
import { AdminHeader, DataTable } from "@/components/admin/ui";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Analytics" };

const retention = [100, 74, 61, 55, 51, 48, 46, 44];

export default function AnalyticsAdmin() {
  return (
    <>
      <AdminHeader title="Learning analytics" description="Used to find curriculum problems, not to maximise screen time." />
      <ScreenState skeleton="dashboard">
        <div className="grid gap-8">
          <section aria-labelledby="ht-h">
            <SectionTitle id="ht-h">Most difficult topics</SectionTitle>
            <DataTable
              caption="Most difficult topics"
              columns={[{ key: "topic", label: "Topic" }, { key: "level", label: "Level" }, { key: "errorRate", label: "Error rate", align: "right" }, { key: "learners", label: "Learners", align: "right" }]}
              rows={hardestTopics.map((t) => ({ ...t, errorRate: `${t.errorRate}%`, learners: t.learners.toLocaleString("en-GB") }))}
            />
          </section>
          <section aria-labelledby="wa-h">
            <SectionTitle id="wa-h">Most common wrong answers</SectionTitle>
            <DataTable
              caption="Common wrong answers"
              columns={[{ key: "question", label: "Question" }, { key: "common", label: "Common wrong answer" }, { key: "share", label: "Share", align: "right" }, { key: "correct", label: "Correct answer" }]}
              rows={wrongAnswers.map((w) => ({ ...w, share: `${w.share}%` }))}
            />
          </section>
          <div className="grid gap-4 lg:grid-cols-2">
            <section aria-labelledby="ab-h">
              <SectionTitle id="ab-h">Where learners leave lessons</SectionTitle>
              <Card as="div" className="divide-y divide-line">
                <ul>
                  {abandonment.map((a) => (
                    <li key={a.lesson} className="flex items-center gap-3 px-4 py-3">
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{a.lesson}</span>
                        <span className="block text-caption text-fg-3">{a.step}</span>
                      </span>
                      <span className="font-bold tabular text-bad">{a.rate}%</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
            <section aria-labelledby="vr-h">
              <SectionTitle id="vr-h">Vocabulary retention by week</SectionTitle>
              <Card className="p-5">
                <ol className="flex h-40 items-end gap-2" aria-label="Share of words still recalled, weeks 0 to 7">
                  {retention.map((r, i) => (
                    <li key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                      <span className="text-caption font-bold tabular">{r}</span>
                      <span className="w-full rounded-t-xs bg-ok-strong" style={{ height: `${r}%` }} />
                      <span className="text-caption text-fg-3">W{i}</span>
                    </li>
                  ))}
                </ol>
              </Card>
            </section>
          </div>
        </div>
      </ScreenState>
    </>
  );
}

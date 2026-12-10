import type { Metadata } from "next";
import { courseHistory } from "@/data/learner";
import { PageHeader } from "@/components/ui/primitives";
import { ScreenState } from "@/components/shell/preview";

export const metadata: Metadata = { title: "Course history" };

export default function HistoryPage() {
  return (
    <>
      <PageHeader back={{ href: "/profile", label: "Profile" }} title="Course history" description="Every lesson, exam and challenge you've finished, newest first." />
      <ScreenState skeleton="table" empty={{ title: "No history yet", body: "Finished lessons appear here with your score.", action: { label: "Start learning", href: "/learn" } }}>
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[36rem] text-left">
            <caption className="sr-only">Course history</caption>
            <thead className="bg-subtle text-small text-fg-2">
              <tr>
                <th scope="col" className="px-5 py-3 font-bold">Activity</th>
                <th scope="col" className="px-5 py-3 font-bold">Unit</th>
                <th scope="col" className="px-5 py-3 font-bold">When</th>
                <th scope="col" className="px-5 py-3 font-bold">Result</th>
                <th scope="col" className="px-5 py-3 text-right font-bold">XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {courseHistory.map((h) => (
                <tr key={h.title + h.when}>
                  <th scope="row" className="px-5 py-3.5 font-bold">{h.title}</th>
                  <td className="px-5 py-3.5 text-fg-2">{h.unit}</td>
                  <td className="px-5 py-3.5 text-fg-2">{h.when}</td>
                  <td className="px-5 py-3.5">{h.result}</td>
                  <td className="px-5 py-3.5 text-right font-display font-[700] tabular">{h.xp || "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ScreenState>
    </>
  );
}

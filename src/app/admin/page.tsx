import { dau14, health, hardestTopics, kpis } from "@/data/admin";
import { Card, SectionTitle } from "@/components/ui/primitives";
import { AdminHeader } from "@/components/admin/ui";
import { ScreenState } from "@/components/shell/preview";

export default function AdminDashboard() {
  const max = Math.max(...dau14);
  return (
    <>
      <AdminHeader title="Dashboard" description="Learning health at a glance. Every figure here will be calculated from the database, never typed in." />
      <ScreenState skeleton="dashboard">
        <section aria-label="Key figures" className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map((k) => (
            <Card key={k.label} className="p-4">
              <p className="text-small text-fg-2">{k.label}</p>
              <p className="font-display text-h1 font-[750] tabular">{k.value}</p>
              <p className="text-caption text-fg-3">{k.change}</p>
            </Card>
          ))}
        </section>
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <section aria-labelledby="dau-h">
            <SectionTitle id="dau-h">Daily active learners, last 14 days</SectionTitle>
            <Card className="p-5">
              <ol className="grid h-48 grid-cols-14 items-end gap-1.5" style={{ gridTemplateColumns: "repeat(14, minmax(0, 1fr))" }} aria-label="Daily active learners">
                {dau14.map((v, i) => (
                  <li key={i} className="flex h-full flex-col justify-end" title={`${v.toLocaleString("en-GB")} learners`}>
                    <span className={i === dau14.length - 1 ? "rounded-t-xs bg-brand" : "rounded-t-xs bg-ink/45"} style={{ height: `${(v / max) * 100}%` }} />
                    <span className="sr-only">{v} learners</span>
                  </li>
                ))}
              </ol>
              <div className="mt-2 flex justify-between text-caption text-fg-3"><span>27 Nov</span><span>Today</span></div>
            </Card>
          </section>
          <section aria-labelledby="sys-h">
            <SectionTitle id="sys-h">System health</SectionTitle>
            <Card as="div" className="divide-y divide-line">
              <ul>
                {health.map((h) => (
                  <li key={h.name} className="flex items-center gap-3 px-4 py-3">
                    <span className={h.status === "ok" ? "size-2.5 rounded-full bg-ok-strong" : "size-2.5 rounded-full bg-warn"} aria-label={h.status === "ok" ? "Healthy" : "Degraded"} />
                    <span className="flex-1 font-semibold">{h.name}</span>
                    <span className="text-caption text-fg-3">{h.detail}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        </div>
        <section aria-labelledby="q-h" className="mt-8">
          <SectionTitle id="q-h">Content quality: topics with the most errors</SectionTitle>
          <Card as="div" className="divide-y divide-line">
            <ul>
              {hardestTopics.slice(0, 3).map((t) => (
                <li key={t.topic} className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[1fr_10rem_5rem]">
                  <span className="font-semibold">{t.topic} <span className="font-normal text-fg-3">({t.level})</span></span>
                  <span className="hidden h-2 overflow-hidden rounded-full bg-muted sm:block"><span className="block h-full rounded-full bg-bad-strong" style={{ width: `${t.errorRate * 2}%` }} /></span>
                  <span className="text-right font-bold tabular text-bad">{t.errorRate}%</span>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      </ScreenState>
    </>
  );
}

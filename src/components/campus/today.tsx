"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Bell, Building2, CalendarDays, ExternalLink, ListChecks, MessageCircle, PenLine, Plus, RefreshCw, Video } from "lucide-react";
import { useLearner } from "@/lib/learner-store";
import { planner, upcoming, KIND_LABEL, daysUntil, fromKey, itemsOn, dayKeyOf } from "@/lib/planner";
import { syllabus, progressOf } from "@/lib/syllabus";
import { school, checkSchool, isNew, markSchoolSeen, setSchoolSite } from "@/lib/school-updates";
import { useDesk } from "@/lib/desk";
import { Bar, Btn, Empty, field, Pane, Tile } from "./ui";
import type { CampusTab } from "./campus";

const noop = () => () => {};
const nowMs = () => Math.floor(Date.now() / 60000) * 60000;

function dayLabel(key: string, now: Date) {
  const d = daysUntil(key, now);
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  return fromKey(key).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

export function TodayView({ go }: { go: (t: CampusTab) => void }) {
  const s = useLearner();
  const plans = planner.use();
  const syl = syllabus.use();
  const desk = useDesk();
  const ms = useSyncExternalStore(noop, nowMs, () => 0);
  const now = useMemo(() => new Date(ms || 0), [ms]);
  const next = ms ? upcoming(plans, now, 14, 6) : [];
  const overall = syl && syl.subjects.length ? Math.round(syl.subjects.reduce((n, x) => n + progressOf(x), 0) / syl.subjects.length) : null;
  const exams = (syl?.subjects ?? []).filter((x) => x.exam && ms && daysUntil(x.exam, now) >= 0).sort((a, b) => (a.exam! < b.exam! ? -1 : 1));
  const dueSoon = ms ? desk.filter((w) => !w.done && w.due && daysUntil(w.due, now) >= 0 && daysUntil(w.due, now) <= 7).length : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="grid content-start gap-5">
        <Pane title="Next up" action={<Btn kind="quiet" onClick={() => go("planner")}><Plus className="size-4" aria-hidden /> Add</Btn>}>
          {next.length ? (
            <ul className="grid gap-2">
              {next.map((it) => (
                <li key={`${it.id}-${it.on}`} className="flex items-center gap-3 rounded-2xl bg-subtle/60 p-3">
                  <Tile icon={it.kind === "meeting" ? Video : it.kind === "deadline" ? PenLine : it.kind === "exam" ? ListChecks : CalendarDays} size={38} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{it.title}</span>
                    <span className="block text-caption font-semibold text-fg-2">
                      {KIND_LABEL[it.kind]} · {dayLabel(it.on, now)}
                      {it.time ? ` · ${it.time}` : ""}
                      {it.subject ? ` · ${it.subject}` : ""}
                    </span>
                  </span>
                  {it.kind === "meeting" && it.room ? (
                    <a href={`/live?room=${it.room}&host=1&name=${encodeURIComponent(it.title)}`} className="rounded-full bg-[#1f2fa8] px-3 py-1.5 text-caption font-bold text-white">Join</a>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={CalendarDays} title="Nothing planned yet" body="Add your timetable, exams and deadlines. Wisdawn reminds you at the right time.">
              <Btn onClick={() => go("planner")}>Open the planner</Btn>
            </Empty>
          )}
        </Pane>
        <SchoolUpdates />
      </div>
      <div className="grid content-start gap-5">
        <Pane title="Quick actions">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Message a friend", icon: MessageCircle, tab: "people" as const },
              { label: "Start a meeting", icon: Video, tab: "meetings" as const },
              { label: "Add homework", icon: PenLine, tab: "desk" as const },
              { label: "Set a reminder", icon: Bell, tab: "planner" as const },
            ].map((a) => (
              <button key={a.label} type="button" onClick={() => go(a.tab)} className="flex flex-col items-start gap-2 rounded-2xl bg-subtle/70 p-3 text-left text-small font-bold transition-colors hover:bg-muted">
                <Tile icon={a.icon} size={34} />
                {a.label}
              </button>
            ))}
          </div>
        </Pane>
        <Pane title="My syllabus" action={<Btn kind="quiet" onClick={() => go("syllabus")}>Open</Btn>}>
          {syl && overall !== null ? (
            <div className="grid gap-3">
              <p className="text-small font-semibold text-fg-2">{syl.title}</p>
              <div className="flex items-baseline gap-2"><span className="font-display text-display font-[700] leading-none">{overall}%</span><span className="text-small font-bold text-fg-2">covered</span></div>
              <Bar value={overall} />
              {exams[0] ? (
                <p className="rounded-2xl bg-ink-soft px-3 py-2 text-small font-bold">
                  {exams[0].name} exam {daysUntil(exams[0].exam!, now) === 0 ? "is today" : `in ${daysUntil(exams[0].exam!, now)} days`}
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-small font-semibold text-fg-2">Add your school or university syllabus and tick off every topic as you study and revise it.</p>
          )}
        </Pane>
        <WeekReport now={now} ready={Boolean(ms)} />
        <Pane title="Study Desk">
          <p className="text-small font-semibold text-fg-2">{desk.filter((w) => !w.done).length} pieces of work open{dueSoon ? `, ${dueSoon} due this week` : ""}.</p>
          <Btn kind="quiet" className="mt-3" onClick={() => go("desk")}>Open the desk</Btn>
        </Pane>
        {s?.profile?.about?.institution?.name ? null : (
          <p className="px-2 text-caption font-semibold text-fg-3">Tip: add your school or university in Settings so Campus can follow its notices.</p>
        )}
      </div>
    </div>
  );
}

function SchoolUpdates() {
  const s = useLearner();
  const st = school.use();
  const inst = s?.profile?.about?.institution;
  const site = st.site ?? inst?.website;
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const name = inst?.name ?? "Your school or university";
  const refresh = async () => {
    setBusy(true);
    await checkSchool(inst?.website);
    setBusy(false);
  };
  useEffect(() => {
    if (!site || st.items.length || st.error) return;
    const t = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site]);
  const fresh = st.items.filter((i) => isNew(st, i)).length;
  return (
    <Pane
      title={<span className="flex items-center gap-2">From {name}{fresh ? <span className="rounded-full bg-[#1f2fa8] px-2 py-0.5 text-caption font-bold text-white">{fresh} new</span> : null}</span>}
      action={site ? <Btn kind="quiet" onClick={() => void refresh()} disabled={busy} label="Check for new notices"><RefreshCw className={busy ? "size-4 animate-spin" : "size-4"} aria-hidden /></Btn> : null}
    >
      {!site ? (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setSchoolSite(draft);
            void checkSchool();
          }}
        >
          <p className="text-small font-semibold text-fg-2">Add your school&apos;s or university&apos;s website. Campus reads its notices, circulars, exam and holiday news, and tells you when something new is posted.</p>
          <div className="flex gap-2">
            <input className={field} value={draft} onChange={(e) => setDraft(e.target.value.slice(0, 200))} placeholder="e.g. www.yourschool.edu" aria-label="School or university website" inputMode="url" />
            <Btn type="submit" disabled={draft.trim().length < 4}>Follow</Btn>
          </div>
        </form>
      ) : st.error ? (
        <div className="grid gap-2">
          <p className="text-small font-semibold text-fg-2">{st.error}</p>
          <p className="text-caption font-semibold text-fg-3">{site.replace(/^https?:\/\//, "")}</p>
          <div className="flex gap-2"><Btn kind="quiet" onClick={() => void refresh()}>Try again</Btn><Btn kind="quiet" onClick={() => setSchoolSite("")}>Change website</Btn></div>
        </div>
      ) : st.items.length ? (
        <div className="grid gap-2">
          <ul className="grid gap-1.5">
            {st.items.slice(0, 10).map((i) => (
              <li key={i.link + i.title}>
                <a href={i.link} target="_blank" rel="noopener noreferrer" onClick={markSchoolSeen} className="flex items-start gap-3 rounded-2xl p-2.5 transition-colors hover:bg-subtle">
                  <Building2 className="mt-0.5 size-5 shrink-0 text-ink" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block text-small font-bold">{i.title}</span>
                    {i.date ? <span className="block text-caption font-semibold text-fg-3">{new Date(i.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span> : null}
                  </span>
                  {isNew(st, i) ? <span className="mt-1 size-2 shrink-0 rounded-full bg-[#2f4cff]" aria-label="New" /> : <ExternalLink className="mt-0.5 size-4 shrink-0 text-fg-3" aria-hidden />}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-caption font-semibold text-fg-3">
            From {site.replace(/^https?:\/\//, "").replace(/\/$/, "")}{st.source === "page" ? " (links on its home page)" : " (its news feed)"}. Checked every 30 minutes while Wisdawn is open.
          </p>
        </div>
      ) : (
        <p className="text-small font-semibold text-fg-2">{busy ? "Reading the website…" : "No notices found on the website's home page yet. Campus keeps checking."}</p>
      )}
    </Pane>
  );
}

/** This week at a glance: what was planned and done, the syllabus covered and revised, and exams ahead. */
function WeekReport({ now, ready }: { now: Date; ready: boolean }) {
  const plans = planner.use();
  const syl = syllabus.use();
  if (!ready) return null;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => dayKeyOf(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
  const week = days.flatMap((k) => itemsOn(plans, k).filter((x) => !x.weekly && !x.id.startsWith("desk-")));
  const done = week.filter((x) => x.done).length;
  const topics = (syl?.subjects ?? []).flatMap((x) => x.topics);
  const revised = topics.filter((t) => t.state === "revised").length;
  const studied = topics.filter((t) => t.state === "studied").length;
  const exams = (syl?.subjects ?? []).filter((x) => x.exam && daysUntil(x.exam, now) >= 0 && daysUntil(x.exam, now) <= 30).length + plans.filter((x) => x.kind === "exam" && daysUntil(x.date, now) >= 0 && daysUntil(x.date, now) <= 30).length;
  const stats = [
    { n: `${done}/${week.length}`, l: "plans done" },
    { n: String(studied + revised), l: "topics studied" },
    { n: String(revised), l: "revised" },
    { n: String(exams), l: "exams in 30 days" },
  ];
  return (
    <Pane title="This week">
      <div className="grid grid-cols-2 gap-2">
        {stats.map((x) => (
          <div key={x.l} className="rounded-2xl bg-subtle/70 p-3">
            <span className="block font-display text-h2 font-[700] leading-none tabular-nums">{x.n}</span>
            <span className="text-caption font-bold text-fg-2">{x.l}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-caption font-semibold text-fg-3">
        {topics.length ? (revised * 2 + studied >= topics.length ? "Strong week. Keep revising a little every day." : "Tip: tick topics in Syllabus as you study them, then make a revision plan before each exam.") : "Add your syllabus to see your progress here."}
      </p>
    </Pane>
  );
}

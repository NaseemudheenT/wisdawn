"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CalendarDays, ListChecks, NotebookPen, PenLine, Sun, Users, Video } from "lucide-react";
import { NotesView } from "./notes-view";
import { useLearner } from "@/lib/learner-store";
import { PersonAvatar } from "@/components/art/avatar";
import { cn } from "@/lib/cn";
import { TodayView } from "./today";
import { PeopleView } from "./people";
import { MeetingsView } from "./meetings";
import { SyllabusView } from "./syllabus-view";
import { PlannerView } from "./planner-view";
import { StudyDesk } from "@/components/desk/study-desk";

export type CampusTab = "today" | "people" | "meetings" | "notes" | "desk" | "syllabus" | "planner";
const TABS: { id: CampusTab; label: string; icon: typeof Sun }[] = [
  { id: "today", label: "Today", icon: Sun },
  { id: "people", label: "Study groups", icon: Users },
  { id: "meetings", label: "WisMeeting", icon: Video },
  { id: "notes", label: "Notes", icon: NotebookPen },
  { id: "desk", label: "Desk", icon: PenLine },
  { id: "syllabus", label: "Syllabus", icon: ListChecks },
  { id: "planner", label: "Planner", icon: CalendarDays },
];

/**
 * Campus: the learner's own private place for learning. Study groups and study meetings (personal chats and calls
 * are in WisTalk);
 * their Study Desk; their school's or university's syllabus with a tracker; a planner with reminders; and the
 * latest notices from their own school's website. Only the learner sees it.
 */
export function Campus() {
  const s = useLearner();
  const [tab, setTab] = useState<CampusTab>("today");

  const pick = (t: CampusTab) => {
    setTab(t);
    const u = new URL(window.location.href);
    u.searchParams.set("tab", t);
    window.history.replaceState(null, "", u);
  };
  const p = s?.profile;
  const inst = p?.about?.institution;
  return (
    <div className="grid gap-5">
      <Suspense fallback={null}>
        <TabFromUrl onTab={setTab} />
      </Suspense>
      <header className="glass relative overflow-hidden rounded-[30px] p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-[radial-gradient(circle,rgb(60_80_255/0.35),transparent_65%)]" aria-hidden />
        <div className="relative flex flex-wrap items-center gap-4">
          {p ? <PersonAvatar name={p.name} look={p.look} size={72} ring /> : <span className="size-[72px] rounded-full bg-subtle" />}
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-h1 font-[700] leading-none">Campus</h1>
            <p className="mt-1.5 text-body font-semibold text-fg-2">
              {p ? `${p.name.split(" ")[0]}'s private space` : "Your private space"}
              {inst?.name ? ` · ${inst.name}` : ""}
            </p>
          </div>
        </div>
        <nav aria-label="Campus" className="relative mt-5 -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-none">
          {TABS.map((t) => {
            const Icon = t.icon;
            const on = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={on}
                onClick={() => pick(t.id)}
                className={cn(
                  "inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-small font-bold transition-colors",
                  on ? "bg-[#1f2fa8] text-white shadow-[0_10px_24px_-12px_rgb(31_47_168/0.9)]" : "bg-subtle/80 text-fg-2 hover:text-fg",
                )}
              >
                <Icon className="size-[18px]" strokeWidth={2.2} aria-hidden />
                {t.label}
              </button>
            );
          })}
        </nav>
      </header>
      {tab === "today" ? <TodayView go={pick} /> : null}
      {tab === "people" ? <PeopleView mode="study" /> : null}
      {tab === "meetings" ? <MeetingsView /> : null}
      {tab === "notes" ? <NotesView /> : null}
      {tab === "desk" ? <StudyDesk /> : null}
      {tab === "syllabus" ? <SyllabusView /> : null}
      {tab === "planner" ? <PlannerView /> : null}
    </div>
  );
}

/** Follows ?tab= in the address, so links like "Chats and calls" in More open the right view even on Campus. */
function TabFromUrl({ onTab }: { onTab: (t: CampusTab) => void }) {
  const q = useSearchParams();
  const t = q.get("tab") as CampusTab | null;
  useEffect(() => {
    const id = window.setTimeout(() => t && TABS.some((x) => x.id === t) && onTab(t), 0);
    return () => window.clearTimeout(id);
  }, [t, onTab]);
  return null;
}

"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Bell, CalendarDays, ChevronLeft, ChevronRight, Repeat, Trash2 } from "lucide-react";
import { addPlan, dayKeyOf, fromKey, itemsOn, KIND_LABEL, planner, removePlan, updatePlan, type PlanKind } from "@/lib/planner";
import { askNotifications, notificationState } from "@/lib/reminders";
import { syllabus } from "@/lib/syllabus";
import { cn } from "@/lib/cn";
import { parseTimetable } from "@/lib/timetable-import";
import { useDictation } from "./notes-view";
import { useToast } from "@/components/ui/overlays";
import { Camera, FileUp, Mic, Square, Upload } from "lucide-react";
import { readTimetablePhoto } from "@/lib/timetable-photo";
import { Btn, Empty, field, Pane } from "./ui";

const noop = () => () => {};
const todayKey = () => dayKeyOf(new Date());
const notif = () => notificationState();
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const REMIND: { v: string; label: string }[] = [
  { v: "", label: "No reminder" },
  { v: "0", label: "At the time" },
  { v: "10", label: "10 minutes before" },
  { v: "30", label: "30 minutes before" },
  { v: "60", label: "1 hour before" },
  { v: "180", label: "3 hours before" },
];

/** A month calendar of classes, exams, deadlines, events and meetings (plus Study Desk due dates), with reminders. */
export function PlannerView() {
  const plans = planner.use();
  const syl = syllabus.use();
  const today = useSyncExternalStore(noop, todayKey, () => "");
  const perm = useSyncExternalStore(noop, notif, () => "default" as const);
  const [month, setMonth] = useState<string>("");
  const [sel, setSel] = useState<string>("");
  const base = month || today.slice(0, 7);
  const day = sel || today;
  const [kind, setKind] = useState<PlanKind>("class");
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [subject, setSubject] = useState("");
  const [remind, setRemind] = useState("10");
  const [weekly, setWeekly] = useState(false);
  const [asked, setAsked] = useState(false);

  const cells = useMemo(() => {
    if (!base) return [];
    const [y, m] = base.split("-").map(Number);
    const first = new Date(y, m - 1, 1);
    const lead = (first.getDay() + 6) % 7;
    const days = new Date(y, m, 0).getDate();
    return Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, i) => {
      const d = i - lead + 1;
      return d >= 1 && d <= days ? dayKeyOf(new Date(y, m - 1, d)) : "";
    });
  }, [base]);
  const shift = (n: number) => {
    const [y, m] = base.split("-").map(Number);
    const d = new Date(y, m - 1 + n, 1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  };
  const exams = new Set((syl?.subjects ?? []).map((s) => s.exam).filter(Boolean) as string[]);
  const list = day ? itemsOn(plans, day) : [];
  const examsToday = (syl?.subjects ?? []).filter((s) => s.exam === day);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <Pane
        title={base ? new Date(Number(base.slice(0, 4)), Number(base.slice(5)) - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" }) : "Calendar"}
        action={
          <div className="flex gap-1">
            <Btn kind="quiet" onClick={() => shift(-1)} label="Previous month"><ChevronLeft className="size-4" aria-hidden /></Btn>
            <Btn kind="quiet" onClick={() => { setMonth(""); setSel(""); }}>Today</Btn>
            <Btn kind="quiet" onClick={() => shift(1)} label="Next month"><ChevronRight className="size-4" aria-hidden /></Btn>
          </div>
        }
      >
        <div className="grid grid-cols-7 gap-1 text-center" role="grid" aria-label="Month">
          {WEEK.map((w) => <span key={w} className="py-1 text-caption font-bold text-fg-3">{w}</span>)}
          {cells.map((k, i) => {
            if (!k) return <span key={i} />;
            const its = itemsOn(plans, k);
            const on = k === day;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setSel(k)}
                aria-pressed={on}
                aria-label={`${fromKey(k).toLocaleDateString(undefined, { day: "numeric", month: "long" })}: ${its.length} items`}
                className={cn("flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl text-small font-bold transition-colors sm:aspect-[1.2]", on ? "bg-[#1f2fa8] text-white" : k === today ? "bg-ink-soft" : "hover:bg-subtle")}
              >
                {Number(k.slice(8))}
                <span className="flex h-1.5 gap-0.5">
                  {its.slice(0, 3).map((x) => <span key={x.id} className={cn("size-1.5 rounded-full", on ? "bg-white" : x.kind === "exam" ? "bg-bad" : x.kind === "deadline" ? "bg-[#d98a00]" : "bg-[#2f4cff]")} />)}
                  {exams.has(k) ? <span className={cn("size-1.5 rounded-full", on ? "bg-white" : "bg-bad")} /> : null}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-5">
          <h3 className="font-display text-h3 font-[700]">{day ? fromKey(day).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }) : ""}</h3>
          {list.length || examsToday.length ? (
            <ul className="mt-2 grid gap-1.5">
              {examsToday.map((s) => (
                <li key={s.id} className="flex items-center gap-3 rounded-2xl bg-bad/10 p-3 text-small font-bold">{s.name} exam</li>
              ))}
              {list.map((x) => (
                <li key={x.id} className="flex items-center gap-3 rounded-2xl bg-subtle/60 p-3">
                  {x.id.startsWith("desk-") ? null : (
                    <input type="checkbox" checked={Boolean(x.done)} onChange={(e) => updatePlan(x.id, { done: e.target.checked })} className="size-5 accent-[#1f2fa8]" aria-label={`Done: ${x.title}`} />
                  )}
                  <span className={cn("min-w-0 flex-1", x.done && "line-through opacity-60")}>
                    <span className="block truncate font-bold">{x.title}</span>
                    <span className="flex items-center gap-1.5 text-caption font-semibold text-fg-2">
                      {KIND_LABEL[x.kind]}{x.time ? ` · ${x.time}` : ""}{x.subject ? ` · ${x.subject}` : ""}{x.id.startsWith("desk-") ? " · Study Desk" : ""}
                      {x.weekly ? <Repeat className="size-3" aria-label="Every week" /> : null}
                      {x.remind !== undefined ? <Bell className="size-3" aria-label="Reminder on" /> : null}
                    </span>
                  </span>
                  {x.kind === "meeting" && x.room ? <a href={`/live?room=${x.room}&host=1&name=${encodeURIComponent(x.title)}`} className="rounded-full bg-[#1f2fa8] px-3 py-1.5 text-caption font-bold text-white">Join</a> : null}
                  {x.id.startsWith("desk-") ? null : <Btn kind="danger" onClick={() => removePlan(x.id)} label={`Delete ${x.title}`}><Trash2 className="size-4" aria-hidden /></Btn>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-small font-semibold text-fg-2">Nothing on this day.</p>
          )}
        </div>
      </Pane>
      <div className="grid content-start gap-5">
        <ImportTimetable />
        <Pane title="Add to this day">
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim() || !day) return;
              addPlan({ kind, title: title.trim().slice(0, 100), date: day, time: time || undefined, subject: subject.trim() || undefined, remind: remind === "" ? undefined : Number(remind), weekly: kind === "class" ? weekly : undefined });
              setTitle("");
              setSubject("");
            }}
          >
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Type">
              {(["class", "exam", "deadline", "event", "reminder"] as PlanKind[]).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className={cn("h-9 rounded-full px-3 text-small font-bold", kind === k ? "bg-[#1f2fa8] text-white" : "bg-subtle text-fg-2")}>{KIND_LABEL[k]}</button>
              ))}
            </div>
            <input className={field} value={title} onChange={(e) => setTitle(e.target.value.slice(0, 100))} placeholder={kind === "class" ? "e.g. Physics lecture" : kind === "exam" ? "e.g. Maths unit test" : kind === "deadline" ? "e.g. Lab record" : "What is it?"} aria-label="Title" />
            <div className="grid grid-cols-2 gap-2">
              <input type="time" className={field} value={time} onChange={(e) => setTime(e.target.value)} aria-label="Time" />
              <input className={field} value={subject} onChange={(e) => setSubject(e.target.value.slice(0, 40))} placeholder="Subject" aria-label="Subject" />
            </div>
            <select className={field} value={remind} onChange={(e) => setRemind(e.target.value)} aria-label="Reminder">
              {REMIND.map((r) => <option key={r.v} value={r.v}>{r.label}</option>)}
            </select>
            {kind === "class" ? (
              <label className="flex items-center gap-2 text-small font-bold"><input type="checkbox" checked={weekly} onChange={(e) => setWeekly(e.target.checked)} className="size-5 accent-[#1f2fa8]" /> Every week (timetable)</label>
            ) : null}
            <Btn type="submit" disabled={!title.trim()}>Add</Btn>
          </form>
        </Pane>
        {perm === "default" && !asked ? (
          <Pane>
            <p className="text-small font-semibold text-fg-2">Allow notifications so reminders and school notices reach you while Wisdawn is in the background.</p>
            <Btn className="mt-3" onClick={() => void askNotifications().then(() => setAsked(true))}><Bell className="size-4" aria-hidden /> Allow notifications</Btn>
          </Pane>
        ) : perm === "denied" ? (
          <Pane><p className="text-small font-semibold text-fg-2">Notifications are blocked in this browser, so reminders show inside Wisdawn while it&apos;s open.</p></Pane>
        ) : null}
        {!plans.length ? <Empty icon={CalendarDays} title="Build your week" body="Add your class timetable once with Every week, then exams and deadlines as they come." /> : null}
      </div>
    </div>
  );
}

/** Paste, speak or upload a timetable or test schedule; Wisdawn turns it into weekly classes and dated exams. */
function ImportTimetable() {
  const { toast } = useToast();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [reading, setReading] = useState<number | null>(null);
  const dict = useDictation((t) => setText((x) => (x ? `${x}\n${t}` : t)));
  const preview = text.trim() ? parseTimetable(text, new Date()) : [];
  return (
    <Pane title="Import a timetable" action={<Btn kind="quiet" onClick={() => setOpen((v) => !v)}>{open ? "Close" : "Import"}</Btn>}>
      {open ? (
        <div className="grid gap-3">
          <p className="text-small font-semibold text-fg-2">Paste your timetable or test schedule, speak it, take a photo of it, or upload a text file. One line each, like “Monday 9:00 Physics” or “12/01 Maths unit test”.</p>
          <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, 8000))} rows={6} className="w-full rounded-xl border border-line bg-elevated/80 p-3 text-small font-semibold outline-none focus:border-ink" placeholder={"Monday 9:00 Physics, 11:00 Maths\nTuesday 10:30 Chemistry lab\n15/01 Physics unit test"} aria-label="Timetable" />
          <div className="flex flex-wrap gap-2">
            <Btn kind={dict.on ? "danger" : "quiet"} onClick={() => (dict.on ? dict.stop() : !dict.start() && toast({ title: "Dictation isn't available in this browser", tone: "warn" }))}>
              {dict.on ? <Square className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />} {dict.on ? "Stop" : "Speak it"}
            </Btn>
            <label className={cn("inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-subtle px-4 text-small font-bold hover:bg-muted", reading !== null && "pointer-events-none opacity-60")}>
              <Camera className="size-4" aria-hidden /> {reading !== null ? `Reading… ${Math.round(reading * 100)}%` : "Photo"}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  setReading(0);
                  void readTimetablePhoto(f, setReading)
                    .then((r) => {
                      setText(r.text.slice(0, 8000));
                      if (!r.text.trim()) toast({ title: "No timetable found in that photo", body: "Try a straight, well-lit photo, or type it in.", tone: "warn" });
                      else if (r.by === "device") toast({ title: "Read on this device", body: "Check the lines: printed timetables read best.", tone: "info" });
                    })
                    .catch(() => toast({ title: "The photo couldn't be read", tone: "warn" }))
                    .finally(() => setReading(null));
                }}
              />
            </label>
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-subtle px-4 text-small font-bold hover:bg-muted">
              <FileUp className="size-4" aria-hidden /> Text file
              <input type="file" accept=".txt,.csv,text/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void f.text().then((t) => setText(t.slice(0, 8000))); e.target.value = ""; }} />
            </label>
          </div>
          {preview.length ? (
            <>
              <ul className="grid max-h-48 gap-1 overflow-y-auto text-small font-semibold">
                {preview.map((x, i) => (
                  <li key={i} className="flex gap-2 rounded-xl bg-subtle/60 px-3 py-1.5"><span className="font-bold">{KIND_LABEL[x.kind]}</span><span className="flex-1 truncate">{x.title}</span><span className="text-fg-3">{x.weekly ? `every ${fromKey(x.date).toLocaleDateString(undefined, { weekday: "short" })}` : fromKey(x.date).toLocaleDateString(undefined, { day: "numeric", month: "short" })}{x.time ? ` ${x.time}` : ""}</span></li>
                ))}
              </ul>
              <Btn onClick={() => { for (const x of preview) addPlan(x); toast({ title: `${preview.length} added to your planner`, body: "Classes repeat every week. Reminders are set.", tone: "ok" }); setText(""); setOpen(false); }}>
                <Upload className="size-4" aria-hidden /> Add {preview.length} to the planner
              </Btn>
            </>
          ) : null}
        </div>
      ) : (
        <p className="text-small font-semibold text-fg-2">Bring your whole week in at once, by typing, speaking or uploading it.</p>
      )}
    </Pane>
  );
}

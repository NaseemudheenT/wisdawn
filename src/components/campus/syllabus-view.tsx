"use client";

import { useState } from "react";
import { BookOpenCheck, Check, CircleDashed, ListChecks, Plus, RotateCcw, Sparkles, Trash2, X } from "lucide-react";
import { useLearner } from "@/lib/learner-store";
import { addSubject, addTopic, applyTemplate, fromText, progressOf, removeSubject, removeTopic, setExamDate, setTopic, suggestTemplate, syllabus, TEMPLATES, type TopicState } from "@/lib/syllabus";
import { openWis } from "@/components/wis/wis";
import { cn } from "@/lib/cn";
import { makeRevisionPlan } from "@/lib/revision-plan";
import { Bar, Btn, field, Pane, Tile } from "./ui";

const NEXT: Record<TopicState, TopicState> = { todo: "studied", studied: "revised", revised: "todo" };
const LABEL: Record<TopicState, string> = { todo: "Not started", studied: "Studied", revised: "Revised" };

/** The learner's own syllabus, subject by subject, with every topic ticked off as it is studied and revised. */
export function SyllabusView() {
  const s = useLearner();
  const syl = syllabus.use();
  if (!syl) return <Choose suggested={suggestTemplate(s?.profile?.about)} />;
  const overall = syl.subjects.length ? Math.round(syl.subjects.reduce((n, x) => n + progressOf(x), 0) / syl.subjects.length) : 0;
  return (
    <div className="grid gap-5">
      <Pane>
        <div className="flex flex-wrap items-center gap-4">
          <Tile icon={ListChecks} size={52} />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-h2 font-[700] leading-tight">{syl.title}</h2>
            <p className="text-caption font-semibold text-fg-3">{syl.source}</p>
          </div>
          <div className="text-right"><span className="font-display text-display font-[700] leading-none">{overall}%</span><span className="block text-caption font-bold text-fg-2">covered</span></div>
        </div>
        <Bar value={overall} className="mt-4" />
        <p className="mt-3 text-caption font-semibold text-fg-3">Tap a topic to move it from Not started to Studied to Revised. Revised counts fully.</p>
      </Pane>
      <div className="grid gap-5 xl:grid-cols-2">
        {syl.subjects.map((sub) => (
          <SubjectCard key={sub.id} id={sub.id} />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <AddLine placeholder="Add a subject" onAdd={addSubject} />
        <Btn kind="quiet" onClick={() => { if (window.confirm("Start again with another syllabus? Your ticks here will be cleared.")) syllabus.set(null); }}><RotateCcw className="size-4" aria-hidden /> Change syllabus</Btn>
      </div>
    </div>
  );
}

function SubjectCard({ id }: { id: string }) {
  const syl = syllabus.use();
  const sub = syl?.subjects.find((x) => x.id === id);
  const [all, setAll] = useState(false);
  if (!sub) return null;
  const p = progressOf(sub);
  const shown = all ? sub.topics : sub.topics.slice(0, 8);
  return (
    <Pane
      title={sub.name}
      action={
        <div className="flex items-center gap-2">
          <span className="text-small font-bold tabular-nums text-fg-2">{p}%</span>
          <button type="button" onClick={() => { if (window.confirm(`Remove ${sub.name}?`)) removeSubject(sub.id); }} className="grid size-8 place-items-center rounded-full text-fg-3 hover:bg-subtle hover:text-bad" aria-label={`Remove ${sub.name}`}><Trash2 className="size-4" aria-hidden /></button>
        </div>
      }
    >
      <Bar value={p} />
      <label className="mt-3 flex items-center gap-2 text-small font-bold">
        Exam date
        <input type="date" className="h-9 rounded-xl border border-line bg-elevated/80 px-2 text-small font-semibold" value={sub.exam ?? ""} onChange={(e) => setExamDate(sub.id, e.target.value)} />
      </label>
      {sub.exam ? (
        <button
          type="button"
          onClick={() => {
            const n = makeRevisionPlan(sub.id);
            window.alert(n ? `Added ${n} revision sessions to your planner, one topic a day until the exam, with reminders at 6 pm.` : "Every topic is already revised, or the exam is today.");
          }}
          className="mt-2 inline-flex h-9 items-center gap-1.5 rounded-full bg-[#1f2fa8] px-3.5 text-small font-bold text-white"
        >
          <Sparkles className="size-4" aria-hidden /> Make my revision plan
        </button>
      ) : null}
      <ul className="mt-3 grid gap-1">
        {shown.map((t) => (
          <li key={t.id} className="group flex items-center gap-2">
            <button type="button" onClick={() => setTopic(sub.id, t.id, NEXT[t.state])} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-subtle" aria-label={`${t.name}: ${LABEL[t.state]}. Tap to change`}>
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", t.state === "revised" ? "bg-good text-white" : t.state === "studied" ? "bg-[#1f2fa8] text-white" : "border-2 border-line text-transparent")}>
                {t.state === "revised" ? <Check className="size-4" strokeWidth={3} aria-hidden /> : t.state === "studied" ? <BookOpenCheck className="size-3.5" aria-hidden /> : <CircleDashed className="size-3" aria-hidden />}
              </span>
              <span className={cn("min-w-0 flex-1 text-small font-semibold", t.state === "revised" && "text-fg-2")}>{t.name}</span>
              <span className="hidden text-caption font-bold text-fg-3 sm:inline">{t.state === "todo" ? "" : LABEL[t.state]}</span>
            </button>
            <button type="button" onClick={() => openWis(`Explain "${t.name}" (${sub.name}) simply, step by step, the way it's asked in exams.`)} className="grid size-8 place-items-center rounded-full text-ink opacity-0 transition-opacity hover:bg-subtle group-hover:opacity-100 focus:opacity-100" aria-label={`Ask Wis to explain ${t.name}`}><Sparkles className="size-4" aria-hidden /></button>
            <button type="button" onClick={() => removeTopic(sub.id, t.id)} className="grid size-8 place-items-center rounded-full text-fg-3 opacity-0 transition-opacity hover:bg-subtle group-hover:opacity-100 focus:opacity-100" aria-label={`Remove ${t.name}`}><X className="size-4" aria-hidden /></button>
          </li>
        ))}
      </ul>
      {sub.topics.length > 8 ? <button type="button" onClick={() => setAll(!all)} className="mt-1 px-2 text-small font-bold text-ink">{all ? "Show fewer" : `Show all ${sub.topics.length} topics`}</button> : null}
      <div className="mt-3"><AddLine placeholder="Add a topic" onAdd={(n) => addTopic(sub.id, n)} /></div>
    </Pane>
  );
}

function AddLine({ placeholder, onAdd }: { placeholder: string; onAdd: (n: string) => void }) {
  const [v, setV] = useState("");
  return (
    <form className="flex min-w-[240px] flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); onAdd(v); setV(""); }}>
      <input className={cn(field, "h-10")} value={v} onChange={(e) => setV(e.target.value.slice(0, 120))} placeholder={placeholder} aria-label={placeholder} />
      <Btn type="submit" kind="quiet" disabled={!v.trim()} label={placeholder}><Plus className="size-4" aria-hidden /></Btn>
    </form>
  );
}

function Choose({ suggested }: { suggested: string }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const list = [...TEMPLATES].sort((a, b) => (a.id === suggested ? -1 : b.id === suggested ? 1 : 0));
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
      <Pane title="Start from your syllabus">
        <ul className="grid gap-2 sm:grid-cols-2">
          {list.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => applyTemplate(t.id)} className={cn("flex h-full w-full flex-col items-start gap-1 rounded-2xl border-2 p-4 text-left transition-colors hover:border-ink", t.id === suggested ? "border-ink bg-ink-soft" : "border-line bg-elevated/70")}>
                {t.id === suggested ? <span className="rounded-full bg-[#1f2fa8] px-2 py-0.5 text-caption font-bold text-white">Matches your setup</span> : null}
                <span className="font-display text-h3 font-[700]">{t.title}</span>
                <span className="text-caption font-semibold text-fg-2">{t.subjects.map((x) => x.name).join(", ")}</span>
                <span className="text-caption font-semibold text-fg-3">{t.source}</span>
              </button>
            </li>
          ))}
        </ul>
      </Pane>
      <Pane title="Or paste your own">
        <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); syllabus.set(fromText(title, text)); }}>
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value.slice(0, 80))} placeholder="e.g. B.Tech CSE Semester 1" aria-label="Syllabus name" />
          <textarea className="min-h-48 w-full rounded-xl border border-line bg-elevated/80 p-3 text-small font-semibold outline-none focus:border-ink" value={text} onChange={(e) => setText(e.target.value.slice(0, 20000))} placeholder={"Copy it from your school or university website.\n\nMathematics:\nMatrices\nCalculus\n\nPhysics: Optics, Waves, Quantum physics"} aria-label="Your syllabus" />
          <p className="text-caption font-semibold text-fg-3">A line ending in a colon starts a subject. Every other line is a topic.</p>
          <Btn type="submit" disabled={text.trim().length < 3}>Use my syllabus</Btn>
        </form>
      </Pane>
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Check, FileText, Paperclip, PenLine, Plus, Printer, ScanText, Sparkles, Trash2, X } from "lucide-react";
import { SmartBoard, useLocalBoard } from "@/components/board/smart-board";
import { openWis } from "@/components/wis/wis";
import { addWork, attachFiles, detachFile, fileBlob, readHandwriting, removeWork, updateWork, useDesk, type DeskWork } from "@/lib/desk";
import { useActiveCourse } from "@/lib/active-course";
import { cn } from "@/lib/cn";

const KINDS: { id: DeskWork["kind"]; label: string }[] = [
  { id: "homework", label: "Homework" },
  { id: "assignment", label: "Assignment" },
  { id: "project", label: "Project" },
  { id: "essay", label: "Essay" },
  { id: "slides", label: "Slides" },
  { id: "revision", label: "Revision" },
];
const ACCEPT = ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.rtf,.odt,.odp,.csv,image/*";

/**
 * The Study Desk: a quiet place for the work schools and universities give: homework, assignments, essays,
 * projects and slides. Write, draw and handwrite with the pen tools, keep the brief and files with the work, read a
 * photo of handwriting into typed text, print, and ask Wis for help, all on this device.
 */
export function StudyDesk() {
  const list = useDesk();
  const course = useActiveCourse();
  const [sel, setSel] = useState<string | null>(null);
  const [show, setShow] = useState<"todo" | "done">("todo");
  const [adding, setAdding] = useState(false);
  const current = list.find((w) => w.id === sel) ?? list.find((w) => !w.done) ?? list[0] ?? null;
  const shown = list.filter((w) => (show === "done" ? w.done : !w.done)).sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999"));

  return (
    <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="glass grid content-start gap-3 rounded-[28px] p-4 print:hidden" aria-label="Your homework and projects">
        <button type="button" onClick={() => setAdding(true)} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand font-bold text-white">
          <Plus className="size-5" aria-hidden /> New work
        </button>
        <div role="tablist" aria-label="Show" className="grid grid-cols-2 gap-1 rounded-full bg-subtle p-1">
          {(["todo", "done"] as const).map((k) => (
            <button key={k} role="tab" aria-selected={show === k} type="button" onClick={() => setShow(k)} className={cn("h-9 rounded-full text-small font-bold", show === k ? "bg-elevated text-fg shadow-sm" : "text-fg-2")}>
              {k === "todo" ? `To do (${list.filter((w) => !w.done).length})` : `Done (${list.filter((w) => w.done).length})`}
            </button>
          ))}
        </div>
        {shown.length ? (
          <ul className="grid gap-1.5">
            {shown.map((w) => (
              <li key={w.id}>
                <button type="button" onClick={() => setSel(w.id)} aria-current={current?.id === w.id || undefined} className={cn("grid w-full gap-0.5 rounded-2xl p-3 text-left", current?.id === w.id ? "bg-ink-soft ring-2 ring-ink/40" : "hover:bg-subtle")}>
                  <span className="truncate font-bold">{w.title}</span>
                  <span className="flex flex-wrap items-center gap-1.5 text-caption font-semibold text-fg-2">
                    <span>{w.subject}</span>
                    <span aria-hidden>·</span>
                    <span>{KINDS.find((k) => k.id === w.kind)?.label}</span>
                    {w.due ? <DueChip due={w.due} done={w.done} /> : null}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-1 text-small font-semibold text-fg-3">{show === "todo" ? "Nothing to do. Add homework, an assignment or a project." : "Finished work shows here."}</p>
        )}
      </aside>

      {current ? <WorkEditor key={current.id} work={current} /> : <Welcome onAdd={() => setAdding(true)} />}
      {adding ? <NewWork defaultSubject={course.name} onClose={() => setAdding(false)} onMade={(id) => setSel(id)} /> : null}
    </div>
  );
}

function DueChip({ due, done }: { due: string; done?: boolean }) {
  // Days left are worked out in the browser from the learner's own date.
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setDays(Math.round((new Date(`${due}T23:59:00`).getTime() - Date.now()) / 86400000)), 0);
    return () => window.clearTimeout(t);
  }, [due]);
  if (days === null || done) return <span className="rounded-full bg-subtle px-2 py-0.5">{new Date(`${due}T12:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>;
  return <span className={cn("rounded-full px-2 py-0.5 font-bold", days < 0 ? "bg-bad/15 text-bad" : days <= 1 ? "bg-hl-soft" : "bg-subtle")}>{days < 0 ? "Late" : days === 0 ? "Due today" : days === 1 ? "Due tomorrow" : `${days} days left`}</span>;
}

function Welcome({ onAdd }: { onAdd: () => void }) {
  return (
    <section className="glass grid place-items-center gap-3 rounded-[28px] p-10 text-center">
      <PenLine className="size-10 text-ink" aria-hidden />
      <h2 className="font-display text-h2 font-[700]">Your desk is ready</h2>
      <p className="max-w-md text-fg-2">Bring any homework, assignment, essay or project from your school or university. Write, draw, keep the files, scan your handwriting and print it when it&apos;s done.</p>
      <button type="button" onClick={onAdd} className="mt-2 inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 font-bold text-white">
        <Plus className="size-5" aria-hidden /> Add your first piece of work
      </button>
    </section>
  );
}

function NewWork({ defaultSubject, onClose, onMade }: { defaultSubject: string; onClose: () => void; onMade: (id: string) => void }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState(defaultSubject);
  const [kind, setKind] = useState<DeskWork["kind"]>("homework");
  const [due, setDue] = useState("");
  const field = "h-11 w-full rounded-xl border-2 border-line bg-subtle px-3 font-semibold outline-none focus:border-ink";
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="new-work-h" className="fixed inset-0 z-[90] grid place-items-center bg-black/40 p-4 backdrop-blur-sm">
      <form
        className="glass grid w-full max-w-md gap-3 rounded-[28px] p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          const w = addWork({ title: title.trim(), subject: subject.trim() || "General", kind, due: due || undefined });
          onMade(w.id);
          onClose();
        }}
      >
        <div className="flex items-center justify-between">
          <h2 id="new-work-h" className="font-display text-h3 font-[700]">
            New work
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-subtle">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <label className="grid gap-1 text-small font-bold">
          What is it?
          <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Photosynthesis worksheet" className={field} />
        </label>
        <label className="grid gap-1 text-small font-bold">
          Subject
          <input value={subject} onChange={(e) => setSubject(e.target.value)} className={field} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-small font-bold">
            Type
            <select value={kind} onChange={(e) => setKind(e.target.value as DeskWork["kind"])} className={field}>
              {KINDS.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-small font-bold">
            Due
            <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={field} />
          </label>
        </div>
        <button type="submit" disabled={!title.trim()} className="mt-1 h-11 rounded-full bg-brand font-bold text-white disabled:opacity-50">
          Add to my desk
        </button>
      </form>
    </div>
  );
}

type Tab = "write" | "draw" | "files" | "scan";

function WorkEditor({ work }: { work: DeskWork }) {
  const [tab, setTab] = useState<Tab>("write");
  const [notes, setNotes] = useState(work.notes);
  const board = useLocalBoard(`desk-${work.id}`);
  // Notes save as you type (after a short pause).
  useEffect(() => {
    if (notes === work.notes) return;
    const t = window.setTimeout(() => updateWork(work.id, { notes }), 400);
    return () => window.clearTimeout(t);
  }, [notes, work.id, work.notes]);
  const words = useMemo(() => (notes.trim() ? notes.trim().split(/\s+/).length : 0), [notes]);
  const tabs: { id: Tab; label: string; icon: typeof PenLine }[] = [
    { id: "write", label: "Write", icon: FileText },
    { id: "draw", label: "Draw and handwrite", icon: PenLine },
    { id: "files", label: `Files (${work.files.length})`, icon: Paperclip },
    { id: "scan", label: "Scan handwriting", icon: ScanText },
  ];
  const askWis = () =>
    openWis(`Help me with my ${work.kind} "${work.title}" for ${work.subject}. ${notes.trim() ? `Here is what I have so far: ${notes.trim().slice(0, 900)}` : "I haven't started yet. How should I begin?"}`, true);

  return (
    <section className="grid min-w-0 content-start gap-4">
      <div className="glass flex flex-wrap items-center gap-3 rounded-[28px] p-4 print:hidden">
        <div className="min-w-0 flex-1">
          <input value={work.title} onChange={(e) => updateWork(work.id, { title: e.target.value })} aria-label="Title" className="w-full bg-transparent font-display text-h2 font-[700] outline-none" />
          <p className="text-small font-semibold text-fg-2">
            {work.subject} · {KINDS.find((k) => k.id === work.kind)?.label}
            {work.due ? ` · due ${new Date(`${work.due}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}` : ""}
          </p>
        </div>
        <button type="button" onClick={askWis} className="inline-flex h-10 items-center gap-2 rounded-full bg-ink-soft px-4 text-small font-bold text-fg">
          <Sparkles className="size-4" aria-hidden /> Ask Wis
        </button>
        <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-full bg-subtle px-4 text-small font-bold">
          <Printer className="size-4" aria-hidden /> Print
        </button>
        <button type="button" onClick={() => updateWork(work.id, { done: !work.done })} aria-pressed={Boolean(work.done)} className={cn("inline-flex h-10 items-center gap-2 rounded-full px-4 text-small font-bold", work.done ? "bg-good text-white" : "bg-subtle")}>
          <Check className="size-4" aria-hidden /> {work.done ? "Done" : "Mark done"}
        </button>
        <button type="button" onClick={() => window.confirm(`Delete "${work.title}" and its files from this device?`) && void removeWork(work.id)} aria-label="Delete this work" className="grid size-10 place-items-center rounded-full text-fg-3 hover:bg-subtle hover:text-bad">
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>

      <div role="tablist" aria-label="Tools" className="glass flex flex-wrap gap-1 rounded-full p-1 print:hidden">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => setTab(t.id)} className={cn("inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-3 text-small font-bold", tab === t.id ? "bg-elevated text-fg shadow-sm" : "text-fg-2 hover:text-fg")}>
            <t.icon className="size-4" aria-hidden />
            {t.label}
          </button>
        ))}
      </div>

      {/* What prints: the title and the written work */}
      <div className="desk-print hidden print:block">
        <h1 className="text-[22pt] font-bold">{work.title}</h1>
        <p className="mb-4 text-[11pt]">
          {work.subject} · {KINDS.find((k) => k.id === work.kind)?.label}
          {work.due ? ` · due ${work.due}` : ""}
        </p>
        <div className="whitespace-pre-wrap text-[12pt] leading-relaxed">{notes}</div>
      </div>

      {tab === "write" ? (
        <div className="desk-paper rounded-[24px] p-1 print:hidden">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Start writing…"
            aria-label="Writing"
            spellCheck
            className="min-h-[60vh] w-full resize-y rounded-[22px] bg-transparent p-6 font-serif-book text-[18px] leading-[1.75] text-[#1f2340] outline-none placeholder:text-[#1f2340]/40"
          />
          <p className="px-6 pb-3 text-right text-caption font-semibold text-[#1f2340]/60">{words} words</p>
        </div>
      ) : null}
      {tab === "draw" ? (
        <div className="print:hidden">
          <SmartBoard doc={board.doc} dispatch={board.dispatch} title={work.title} />
        </div>
      ) : null}
      {tab === "files" ? <Files work={work} /> : null}
      {tab === "scan" ? <Scan onText={(text) => setNotes((n) => (n.trim() ? `${n.trimEnd()}\n\n${text}` : text))} done={() => setTab("write")} /> : null}
    </section>
  );
}

function Files({ work }: { work: DeskWork }) {
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const inputId = `desk-files-${work.id}`;
  const add = async (files: FileList | File[]) => {
    setBusy(true);
    try {
      await attachFiles(work.id, files);
    } finally {
      setBusy(false);
    }
  };
  const open = async (id: string) => {
    const blob = await fileBlob(id);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener");
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        if (e.dataTransfer.files.length) void add(e.dataTransfer.files);
      }}
      className={cn("glass grid gap-4 rounded-[28px] p-5 print:hidden", drag && "ring-4 ring-ink/40")}
    >
      <label htmlFor={inputId} className="grid cursor-pointer place-items-center gap-2 rounded-2xl border-2 border-dashed border-line-strong p-8 text-center hover:bg-subtle">
        <Paperclip className="size-7 text-ink" aria-hidden />
        <span className="font-bold">{busy ? "Adding…" : "Add the brief, worksheets, PDFs, photos or documents"}</span>
      </label>
      <input id={inputId} type="file" multiple accept={ACCEPT} className="sr-only" onChange={(e) => e.target.files && void add(e.target.files).finally(() => (e.target.value = ""))} />
      {work.files.length ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {work.files.map((f) => (
            <li key={f.id} className="flex items-center gap-3 rounded-2xl bg-subtle p-3">
              <FileText className="size-6 shrink-0 text-ink" aria-hidden />
              <button type="button" onClick={() => void open(f.id)} className="min-w-0 flex-1 text-left">
                <span className="block truncate font-bold">{f.name}</span>
                <span className="block text-caption font-semibold text-fg-2">{Math.max(1, Math.round(f.size / 1024))} KB · tap to open</span>
              </button>
              <button type="button" onClick={() => void detachFile(work.id, f.id)} aria-label={`Remove ${f.name}`} className="grid size-9 place-items-center rounded-full text-fg-3 hover:bg-muted hover:text-bad">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Scan({ onText, done }: { onText: (t: string) => void; done: () => void }) {
  const [img, setImg] = useState<{ blob: Blob; url: string } | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const urlRef = useRef<string | null>(null);
  useEffect(() => () => void (urlRef.current && URL.revokeObjectURL(urlRef.current)), []);
  const pick = (f: File) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(f);
    urlRef.current = url;
    setImg({ blob: f, url });
    setText("");
    setErr("");
  };
  const read = async () => {
    if (!img) return;
    setErr("");
    setProgress(0);
    try {
      setText(await readHandwriting(img.blob, setProgress));
    } catch {
      setErr("The writing couldn't be read on this device. Try a brighter, straighter photo.");
    } finally {
      setProgress(null);
    }
  };
  return (
    <div className="glass grid gap-4 rounded-[28px] p-5 print:hidden">
      <div className="flex flex-wrap gap-2">
        <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-brand px-5 font-bold text-white">
          <Camera className="size-5" aria-hidden /> Take or choose a photo
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
        </label>
        {img ? (
          <button type="button" onClick={() => void read()} disabled={progress !== null} className="inline-flex h-11 items-center gap-2 rounded-full bg-ink-soft px-5 font-bold disabled:opacity-60">
            <ScanText className="size-5" aria-hidden /> {progress !== null ? `Reading… ${Math.round(progress * 100)}%` : "Read the writing"}
          </button>
        ) : null}
      </div>
      <p className="text-small font-semibold text-fg-2">Your photo is read on this device; nothing is uploaded. Neat handwriting and printed text work best. Check the result, then add it to your work.</p>
      {img ? (
        <div className="grid gap-4 md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.url} alt="Your handwriting" className="max-h-[50vh] w-full rounded-2xl object-contain bg-black/5" />
          <div className="grid content-start gap-2">
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="The typed text appears here" aria-label="Typed text from the photo" className="min-h-[30vh] w-full rounded-2xl border-2 border-line bg-subtle p-4 font-semibold outline-none focus:border-ink" />
            {err ? <p className="text-small font-bold text-bad">{err}</p> : null}
            <button
              type="button"
              disabled={!text.trim()}
              onClick={() => {
                onText(text.trim());
                done();
              }}
              className="h-11 rounded-full bg-brand font-bold text-white disabled:opacity-50"
            >
              Add to my writing
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

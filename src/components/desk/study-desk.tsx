"use client";

import { WritingTools } from "@/components/ui/writing-tools";

import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Check, Download, FileText, ListChecks, Paperclip, PenLine, Plus, Printer, ScanText, Sparkles, Target, Timer, Trash2, X } from "lucide-react";
import { SmartBoard, useLocalBoard } from "@/components/board/smart-board";
import { openWis } from "@/components/wis/wis";
import { addWork, attachFiles, detachFile, fileBlob, readHandwriting, removeWork, TEMPLATES, updateWork, useDesk, type DeskWork } from "@/lib/desk";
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
                  {w.steps?.length ? (
                    <span className="mt-1 h-1 overflow-hidden rounded-full bg-subtle" aria-label={`${w.steps.filter((x) => x.done).length} of ${w.steps.length} steps done`}>
                      <span className="block h-full rounded-full bg-ink" style={{ width: `${(100 * w.steps.filter((x) => x.done).length) / w.steps.length}%` }} />
                    </span>
                  ) : null}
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
  const area = useRef<HTMLTextAreaElement>(null);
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
        <DownloadMenu work={work} notes={notes} />
        <button type="button" onClick={() => updateWork(work.id, { done: !work.done })} aria-pressed={Boolean(work.done)} className={cn("inline-flex h-10 items-center gap-2 rounded-full px-4 text-small font-bold", work.done ? "bg-[linear-gradient(160deg,#2234b8,#121a5c)] text-white" : "bg-subtle")}>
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
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_260px]">
          <div className="desk-paper rounded-[24px] p-1 print:hidden">
            <WriteTools area={area} set={setNotes} />
            {!notes.trim() ? (
              <button type="button" onClick={() => setNotes(TEMPLATES[work.kind].notes)} className="mx-5 mt-2 inline-flex h-9 items-center gap-2 rounded-full bg-[#1f2340]/8 px-4 text-small font-bold text-[#1f2340]">
                <FileText className="size-4" aria-hidden /> Start with the {KINDS.find((k) => k.id === work.kind)?.label.toLowerCase()} layout
              </button>
            ) : null}
            <textarea
              ref={area}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Start writing…"
              aria-label="Writing"
              spellCheck
              className="min-h-[60vh] w-full resize-y rounded-[22px] bg-transparent p-6 font-serif-book text-[18px] leading-[1.75] text-[#1f2340] outline-none placeholder:text-[#1f2340]/40"
            />
            <div className="flex items-center justify-end gap-3 px-6 pb-3 text-caption font-semibold text-[#1f2340]/60">
              <WritingTools text={notes} onReplace={setNotes} className="mr-auto" />
              {work.goal ? (
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-28 overflow-hidden rounded-full bg-[#1f2340]/10">
                    <span className="block h-full rounded-full bg-[#3a4fb8]" style={{ width: `${Math.min(100, (100 * words) / work.goal)}%` }} />
                  </span>
                  {words} of {work.goal} words
                </span>
              ) : (
                <span>{words} words</span>
              )}
              <span aria-hidden>·</span>
              <span>about {Math.max(1, Math.round(words / 200))} min to read</span>
            </div>
          </div>
          <div className="grid content-start gap-4 print:hidden">
            <Steps work={work} />
            <Goal work={work} />
            <FocusTimer />
          </div>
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

/* Writing helpers: put a heading, a bullet, a tick box, a line or today's date where the cursor is. */
function WriteTools({ area, set }: { area: React.RefObject<HTMLTextAreaElement | null>; set: (fn: (n: string) => string) => void }) {
  const put = (text: string, lineStart = false) => {
    const el = area.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const at = lineStart ? value.lastIndexOf("\n", a - 1) + 1 : a;
    const next = lineStart ? value.slice(0, at) + text + value.slice(at) : value.slice(0, a) + text + value.slice(b);
    set(() => next);
    const caret = lineStart ? a + text.length : a + text.length;
    window.setTimeout(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    }, 0);
  };
  const tools = [
    { label: "Heading", run: () => put("# ", true) },
    { label: "• Bullet", run: () => put("• ", true) },
    { label: "1. Number", run: () => put("1. ", true) },
    { label: "☐ Tick box", run: () => put("☐ ", true) },
    { label: "Line", run: () => put("\n────────────\n") },
    { label: "Date", run: () => put(new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })) },
  ];
  return (
    <div role="toolbar" aria-label="Writing tools" className="flex flex-wrap gap-1 px-5 pt-4">
      {tools.map((t) => (
        <button key={t.label} type="button" onClick={t.run} className="h-8 rounded-full px-3 text-[12.5px] font-bold text-[#1f2340]/80 hover:bg-[#1f2340]/8">
          {t.label}
        </button>
      ))}
    </div>
  );
}

/* Steps: the work broken into small pieces, ticked off one by one. */
function Steps({ work }: { work: DeskWork }) {
  const [text, setText] = useState("");
  const steps = work.steps ?? [];
  const done = steps.filter((x) => x.done).length;
  const save = (next: NonNullable<DeskWork["steps"]>) => updateWork(work.id, { steps: next });
  return (
    <section className="glass grid gap-2 rounded-[24px] p-4" aria-labelledby={`steps-${work.id}`}>
      <h3 id={`steps-${work.id}`} className="flex items-center gap-2 font-bold">
        <ListChecks className="size-4 text-ink" aria-hidden /> Steps
        {steps.length ? <span className="ml-auto text-caption font-semibold text-fg-2">{done} of {steps.length}</span> : null}
      </h3>
      {steps.length ? (
        <ul className="grid gap-1">
          {steps.map((x) => (
            <li key={x.id} className="group flex items-center gap-2">
              <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl px-1 py-1 hover:bg-subtle">
                <input type="checkbox" checked={Boolean(x.done)} onChange={() => save(steps.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y)))} className="size-4 accent-[var(--ink)]" />
                <span className={cn("min-w-0 flex-1 text-small font-semibold", x.done && "text-fg-3 line-through")}>{x.text}</span>
              </label>
              <button type="button" onClick={() => save(steps.filter((y) => y.id !== x.id))} aria-label={`Remove step: ${x.text}`} className="grid size-7 place-items-center rounded-full text-fg-3 opacity-0 hover:bg-subtle group-hover:opacity-100 focus:opacity-100">
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <button type="button" onClick={() => save(TEMPLATES[work.kind].steps.map((t, i) => ({ id: `s${i}${t.length}`, text: t })))} className="h-9 rounded-full bg-ink-soft text-small font-bold">
          Suggest steps for this {KINDS.find((k) => k.id === work.kind)?.label.toLowerCase()}
        </button>
      )}
      <form
        className="flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          save([...steps, { id: `s${steps.length}-${text.trim().length}-${text.trim().charCodeAt(0)}`, text: text.trim() }]);
          setText("");
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a step" aria-label="New step" className="h-9 min-w-0 flex-1 rounded-full bg-subtle px-3 text-small font-semibold outline-none focus:ring-2 focus:ring-ink/40" />
        <button type="submit" aria-label="Add step" className="grid size-9 place-items-center rounded-full bg-subtle">
          <Plus className="size-4" aria-hidden />
        </button>
      </form>
    </section>
  );
}

/* A word goal for essays and written work. */
function Goal({ work }: { work: DeskWork }) {
  const presets = [250, 500, 1000, 1500, 2000];
  return (
    <section className="glass grid gap-2 rounded-[24px] p-4" aria-labelledby={`goal-${work.id}`}>
      <h3 id={`goal-${work.id}`} className="flex items-center gap-2 font-bold">
        <Target className="size-4 text-ink" aria-hidden /> Word goal
      </h3>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Word goal">
        {presets.map((n) => (
          <button key={n} type="button" role="radio" aria-checked={work.goal === n} onClick={() => updateWork(work.id, { goal: work.goal === n ? undefined : n })} className={cn("h-8 rounded-full px-3 text-caption font-bold", work.goal === n ? "bg-brand text-white" : "bg-subtle")}>
            {n}
          </button>
        ))}
      </div>
    </section>
  );
}

/* A calm focus timer on the desk: 25 minutes of work, then a 5 minute break. */
function FocusTimer() {
  const [mode, setMode] = useState<"work" | "break">("work");
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setLeft((s) => {
        if (s > 1) return s - 1;
        const next = mode === "work" ? "break" : "work";
        setMode(next);
        setRunning(false);
        try {
          new Notification(next === "break" ? "Time for a 5 minute break" : "Break over: back to the desk");
        } catch {}
        return next === "break" ? 5 * 60 : 25 * 60;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running, mode]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return (
    <section className="glass grid gap-2 rounded-[24px] p-4" aria-label="Focus timer">
      <h3 className="flex items-center gap-2 font-bold">
        <Timer className="size-4 text-ink" aria-hidden /> {mode === "work" ? "Focus" : "Break"}
      </h3>
      <p className="font-display text-[34px] font-[700] tabular-nums leading-none" aria-live="polite">
        {mm}:{ss}
      </p>
      <div className="flex gap-1.5">
        <button type="button" onClick={() => setRunning((r) => !r)} className="h-9 flex-1 rounded-full bg-brand text-small font-bold text-white">
          {running ? "Pause" : left === (mode === "work" ? 25 : 5) * 60 ? "Start" : "Resume"}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setLeft((mode === "work" ? 25 : 5) * 60);
          }}
          className="h-9 rounded-full bg-subtle px-3 text-small font-bold"
        >
          Reset
        </button>
      </div>
    </section>
  );
}

/* Download the writing as a Word document or plain text, to hand in or keep. */
function DownloadMenu({ work, notes }: { work: DeskWork; notes: string }) {
  const [open, setOpen] = useState(false);
  const name = (work.title.trim() || "My work").replace(/[^\p{L}\p{N} ._-]+/gu, "").slice(0, 60) || "My work";
  const save = (blob: Blob, ext: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name}.${ext}`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    setOpen(false);
  };
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const word = () => {
    const meta = `${work.subject} · ${KINDS.find((k) => k.id === work.kind)?.label ?? ""}${work.due ? ` · due ${work.due}` : ""}`;
    const body = esc(notes)
      .split(/\n/)
      .map((l) => (l.startsWith("# ") ? `<h2>${l.slice(2)}</h2>` : l.trim() ? `<p>${l}</p>` : "<p>&nbsp;</p>"))
      .join("");
    const html = `<html><head><meta charset="utf-8"><title>${esc(work.title)}</title><style>body{font-family:Georgia,serif;font-size:12pt;line-height:1.6}h1{font-size:20pt}p{margin:0 0 6pt}</style></head><body><h1>${esc(work.title)}</h1><p><i>${esc(meta)}</i></p>${body}</body></html>`;
    save(new Blob(["\ufeff", html], { type: "application/msword" }), "doc");
  };
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inline-flex h-10 items-center gap-2 rounded-full bg-subtle px-4 text-small font-bold">
        <Download className="size-4" aria-hidden /> Download
      </button>
      {open ? (
        <div className="glass absolute right-0 top-12 z-20 grid w-56 gap-1 rounded-2xl p-1.5" role="menu">
          <button type="button" role="menuitem" onClick={word} className="rounded-xl px-3 py-2 text-left text-small font-bold hover:bg-subtle">
            Word document (.doc)
          </button>
          <button type="button" role="menuitem" onClick={() => save(new Blob([`${work.title}\n\n${notes}`], { type: "text/plain;charset=utf-8" }), "txt")} className="rounded-xl px-3 py-2 text-left text-small font-bold hover:bg-subtle">
            Plain text (.txt)
          </button>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); window.print(); }} className="rounded-xl px-3 py-2 text-left text-small font-bold hover:bg-subtle">
            PDF (choose “Save as PDF” when printing)
          </button>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Download, FileText, Folder, Image as ImageIcon, Mic, NotebookPen, Plus, Search, Square, Trash2, Upload, Video, Volume2 } from "lucide-react";
import { addNote, listNotes, MAX_NOTE, onNotes, removeNote, updateNote, type Note } from "@/lib/notes-store";
import { useToast } from "@/components/ui/overlays";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/cn";
import { WritingTools } from "@/components/ui/writing-tools";
import { Btn, Empty, field, Pane, Tile } from "./ui";

type Rec = { start: () => void; stop: () => void; onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null; onend: (() => void) | null; continuous: boolean; interimResults: boolean; lang: string };

/** Speak and it writes: the browser's own speech recognition, in the learner's language. */
function useDictation(onText: (t: string) => void) {
  const [on, setOn] = useState(false);
  const rec = useRef<Rec | null>(null);
  const start = () => {
    const C = (window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }).SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => Rec }).webkitSpeechRecognition;
    if (!C) return false;
    const r = new C();
    r.continuous = true;
    r.interimResults = false;
    r.lang = navigator.language || "en-IN";
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) onText(e.results[i][0].transcript.trim());
    };
    r.onend = () => setOn(false);
    r.start();
    rec.current = r;
    setOn(true);
    return true;
  };
  const stop = () => {
    rec.current?.stop();
    setOn(false);
  };
  return { on, start, stop };
}
export { useDictation };

const kindOf = (n: Note) => (n.text !== undefined ? "note" : n.type.startsWith("image/") ? "image" : n.type.startsWith("video/") ? "video" : n.type === "application/pdf" ? "pdf" : n.type.startsWith("text/") ? "text" : "file");

/** Notes: write, dictate or upload notes, PDFs, photos, videos and whole folders, then read them right here. */
export function NotesView() {
  const { toast } = useToast();
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [open, setOpen] = useState<Note | null>(null);
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("All");
  const [writing, setWriting] = useState(false);
  const files = useRef<HTMLInputElement>(null);
  const folder = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const load = () => void listNotes().then(setNotes).catch(() => setNotes([]));
    load();
    return onNotes(load);
  }, []);
  const upload = async (list: FileList | null) => {
    if (!list?.length) return;
    let n = 0;
    for (const f of Array.from(list).slice(0, 100)) {
      if (f.size > MAX_NOTE) {
        toast({ title: "Too large", body: `${f.name} is over 80 MB.`, tone: "warn" });
        continue;
      }
      const path = (f as File & { webkitRelativePath?: string }).webkitRelativePath;
      await addNote({ name: f.name, type: f.type || "application/octet-stream", size: f.size, blob: f, subject: path ? path.split("/")[0] : subject !== "All" ? subject : undefined });
      n++;
    }
    if (n) toast({ title: n === 1 ? "Saved to your notes" : `${n} files saved to your notes`, body: "Kept on this device. Open them any time, even offline.", tone: "ok" });
  };
  const subjects = useMemo(() => ["All", ...[...new Set((notes ?? []).map((n) => n.subject).filter(Boolean) as string[])].sort()], [notes]);
  const shown = (notes ?? []).filter((n) => (subject === "All" || n.subject === subject) && (!q.trim() || `${n.name} ${n.text ?? ""} ${n.subject ?? ""}`.toLowerCase().includes(q.trim().toLowerCase())));

  if (open) return <Reader note={open} onBack={() => setOpen(null)} />;
  if (writing) return <Writer subject={subject !== "All" ? subject : ""} onDone={() => setWriting(false)} />;
  return (
    <div className="grid gap-5">
      <Pane>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Search notes</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-3" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value.slice(0, 60))} placeholder="Search notes" className={cn(field, "pl-10")} />
          </label>
          <Btn onClick={() => setWriting(true)}><Plus className="size-4" aria-hidden /> New note</Btn>
          <Btn kind="quiet" onClick={() => files.current?.click()}><Upload className="size-4" aria-hidden /> Upload</Btn>
          <Btn kind="quiet" onClick={() => folder.current?.click()}><Folder className="size-4" aria-hidden /> Folder</Btn>
          <input ref={files} type="file" multiple hidden accept="application/pdf,image/*,video/*,text/*,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.md" onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
          <input ref={folder} type="file" multiple hidden {...({ webkitdirectory: "" } as Record<string, string>)} onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
        </div>
        {subjects.length > 1 ? (
          <div className="-mx-1 mt-4 flex gap-1.5 overflow-x-auto px-1 scrollbar-none">
            {subjects.map((x) => (
              <button key={x} type="button" aria-pressed={subject === x} onClick={() => setSubject(x)} className={cn("h-9 shrink-0 rounded-full px-3.5 text-small font-bold", subject === x ? "bg-[#1f2fa8] text-white" : "bg-subtle text-fg-2")}>{x}</button>
            ))}
          </div>
        ) : null}
      </Pane>
      {notes === null ? null : shown.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((n) => {
            const k = kindOf(n);
            return (
              <li key={n.id}>
                <button type="button" onClick={() => setOpen(n)} className="glass flex w-full items-center gap-3 rounded-[22px] p-3.5 text-left transition-transform hover:-translate-y-0.5">
                  <Tile icon={k === "note" ? NotebookPen : k === "image" ? ImageIcon : k === "video" ? Video : FileText} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{n.name}</span>
                    <span className="block truncate text-caption font-semibold text-fg-3">
                      {n.subject ? `${n.subject} · ` : ""}
                      {new Date(n.added).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                      {n.text === undefined ? ` · ${n.size > 1048576 ? `${(n.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n.size / 1024))} KB`}` : ""}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty icon={NotebookPen} title="Your notes live here" body="Write or dictate notes, or upload PDFs, photos of the board, videos and whole folders. Everything stays on this device and opens right here." />
      )}
    </div>
  );
}

function Writer({ subject, onDone }: { subject: string; onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [sub, setSub] = useState(subject);
  const [text, setText] = useState("");
  const dict = useDictation((t) => setText((x) => (x ? `${x} ${t}` : t)));
  const { toast } = useToast();
  return (
    <Pane
      title="New note"
      action={<Btn kind="quiet" onClick={onDone} label="Back to notes"><ArrowLeft className="size-4" aria-hidden /></Btn>}
    >
      <div className="grid gap-3">
        <div className="grid gap-2 sm:grid-cols-[1fr_220px]">
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value.slice(0, 100))} placeholder="Title" aria-label="Title" />
          <input className={field} value={sub} onChange={(e) => setSub(e.target.value.slice(0, 40))} placeholder="Subject" aria-label="Subject" />
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, 100000))} placeholder="Write, or tap the microphone and speak." className="min-h-[40vh] w-full rounded-2xl border border-line bg-elevated/80 p-4 text-body leading-relaxed outline-none focus:border-ink" aria-label="Note" />
        <div className="flex flex-wrap gap-2">
          <Btn kind={dict.on ? "danger" : "quiet"} onClick={() => (dict.on ? dict.stop() : !dict.start() && toast({ title: "Dictation isn't available in this browser", body: "Try Chrome, Edge or Safari.", tone: "warn" }))}>
            {dict.on ? <Square className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
            {dict.on ? "Stop dictating" : "Dictate"}
          </Btn>
          <WritingTools text={text} onReplace={setText} />
          <Btn
            className="ml-auto"
            disabled={!text.trim()}
            onClick={() => {
              void addNote({ name: title.trim() || text.trim().split(/\s+/).slice(0, 6).join(" "), type: "text/plain", size: text.length, text, subject: sub.trim() || undefined }).then(onDone);
            }}
          >
            Save note
          </Btn>
        </div>
      </div>
    </Pane>
  );
}

function Reader({ note, onBack }: { note: Note; onBack: () => void }) {
  const url = useMemo(() => (note.blob ? URL.createObjectURL(note.blob) : ""), [note.blob]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  const [text, setText] = useState<string | null>(note.text ?? null);
  useEffect(() => {
    if (note.text !== undefined || !note.blob || !note.type.startsWith("text/")) return;
    void note.blob.text().then(setText);
  }, [note]);
  const k = kindOf(note);
  return (
    <section className="glass grid gap-4 rounded-[26px] p-4 sm:p-6" aria-label={note.name}>
      <header className="flex flex-wrap items-center gap-2">
        <Btn kind="quiet" onClick={onBack} label="Back to notes"><ArrowLeft className="size-4" aria-hidden /></Btn>
        <h2 className="min-w-0 flex-1 truncate font-display text-h3 font-[700]">{note.name}</h2>
        <input defaultValue={note.subject ?? ""} onBlur={(e) => void updateNote(note.id, { subject: e.target.value.trim() || undefined })} placeholder="Subject" aria-label="Subject" className="h-10 w-36 rounded-xl border border-line bg-elevated/80 px-3 text-small font-semibold" />
        {text ? <Btn kind="quiet" onClick={() => speak(text.slice(0, 4000))} label="Read aloud"><Volume2 className="size-4" aria-hidden /></Btn> : null}
        {url ? (
          <a href={url} download={note.name} className="inline-flex h-10 items-center rounded-full bg-subtle px-3" aria-label="Download"><Download className="size-4" aria-hidden /></a>
        ) : null}
        <Btn kind="danger" onClick={() => { if (window.confirm(`Delete ${note.name}?`)) void removeNote(note.id).then(onBack); }} label="Delete"><Trash2 className="size-4" aria-hidden /></Btn>
      </header>
      {text !== null ? (
        <article className="mx-auto w-full max-w-3xl whitespace-pre-wrap text-lead leading-relaxed">{text}</article>
      ) : k === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={note.name} className="mx-auto max-h-[75vh] rounded-2xl object-contain" />
      ) : k === "video" ? (
        <video src={url} controls playsInline className="mx-auto max-h-[75vh] w-full rounded-2xl" />
      ) : k === "pdf" ? (
        <iframe src={url} title={note.name} className="h-[78vh] w-full rounded-2xl bg-white" />
      ) : (
        <Empty icon={FileText} title="Open it in its own app" body="This kind of file can't be shown inside Wisdawn yet. Download it to open it." />
      )}
    </section>
  );
}

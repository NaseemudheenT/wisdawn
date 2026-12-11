"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Bookmark, BookmarkCheck, NotebookPen, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { course } from "@/lib/progress";
import { useToast } from "@/components/ui/overlays";
import { SwipeRow } from "@/components/ui/swipe-row";

/** Bookmarks and notes, kept on this device. */
const BM = "wisdawn-bookmarks";
const NOTES = "wisdawn-notes";
type Note = { id: string; lessonId: string; text: string; date: string };
const listeners = new Set<() => void>();
const read = (k: string) => {
  try {
    return localStorage.getItem(k) ?? "[]";
  } catch {
    return "[]";
  }
};
const write = (k: string, v: unknown) => {
  localStorage.setItem(k, JSON.stringify(v));
  listeners.forEach((l) => l());
};
function useList<T>(k: string): T[] {
  const raw = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => read(k),
    () => "[]",
  );
  return useMemo(() => JSON.parse(raw) as T[], [raw]);
}

export function BookmarkButton({ lessonId, className }: { lessonId: string; className?: string }) {
  const list = useList<string>(BM);
  const on = list.includes(lessonId);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        write(BM, on ? list.filter((x) => x !== lessonId) : [lessonId, ...list]);
      }}
      aria-pressed={on}
      aria-label={on ? "Remove bookmark" : "Bookmark this lesson"}
      title={on ? "Bookmarked" : "Bookmark"}
      className={cn("grid size-10 place-items-center rounded-xl bg-white/20 transition-colors hover:bg-white/30", className)}
    >
      {on ? <BookmarkCheck className="size-5" aria-hidden /> : <Bookmark className="size-5" aria-hidden />}
    </button>
  );
}

export function Notebook() {
  const bookmarks = useList<string>(BM);
  const notes = useList<Note>(NOTES);
  const ready = course.filter((l) => l.ready);
  const [lessonId, setLessonId] = useState(ready[0]?.id ?? "");
  const [text, setText] = useState("");
  const title = (id: string) => course.find((l) => l.id === id)?.title ?? "Lesson";
  const { toast } = useToast();
  const delNote = (n: Note) => {
    write(NOTES, notes.filter((x) => x.id !== n.id));
    toast({ title: "Note deleted", tone: "info", action: { label: "Undo", run: () => write(NOTES, [n, ...JSON.parse(read(NOTES)).filter((x: Note) => x.id !== n.id)]) } });
  };
  const unit = (id: string) => course.find((l) => l.id === id)?.unit;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="grid content-start gap-4">
        <h2 className="font-display text-h2 font-[600]">My notes</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            write(NOTES, [{ id: `n${Date.now()}`, lessonId, text: text.trim(), date: new Date().toISOString() }, ...notes]);
            setText("");
          }}
          className="glass grid gap-3 rounded-2xl p-4"
        >
          <label className="grid gap-1.5 text-small font-bold">
            Lesson
            <select value={lessonId} onChange={(e) => setLessonId(e.target.value)} className="h-11 rounded-xl border border-line bg-subtle px-3 font-semibold">
              {ready.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.unit.levelId === "pre-a1" ? "Pre-A1" : l.unit.levelId.toUpperCase()} · U{l.unit.number} · {l.title}
                </option>
              ))}
            </select>
          </label>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Write a note: a rule, an example, a word to remember…" className="rounded-xl border border-line bg-subtle p-3 focus:border-ink focus:outline-none" />
          <button type="submit" disabled={!text.trim()} className="inline-flex h-11 items-center justify-center gap-2 justify-self-start rounded-xl bg-brand px-5 font-bold text-white disabled:opacity-50">
            <Plus className="size-4" aria-hidden /> Add note
          </button>
        </form>
        {notes.length ? (
          <ul className="grid gap-3">
            {notes.map((n) => (
              <li key={n.id}>
                <SwipeRow onDelete={() => delNote(n)}>
                <div className="glass rounded-2xl p-4">
                <div className="mb-1 flex items-center gap-2">
                  <Link href={`/lesson/${n.lessonId}`} className="min-w-0 flex-1 truncate text-small font-bold text-ink hover:underline">
                    {title(n.lessonId)}
                  </Link>
                  <span className="text-caption font-semibold text-fg-3">{new Date(n.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                  <button type="button" onClick={() => delNote(n)} className="grid size-8 place-items-center rounded-lg text-fg-3 hover:bg-subtle hover:text-bad" aria-label="Delete note">
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
                <p className="whitespace-pre-wrap">{n.text}</p>
                </div>
                </SwipeRow>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-fg-2">Notes you write appear here, linked to their lessons.</p>
        )}
      </section>
      <aside className="grid content-start gap-3">
        <h2 className="font-display text-h2 font-[600]">Bookmarks</h2>
        {bookmarks.length ? (
          <ul className="glass grid gap-1 rounded-2xl p-2">
            {bookmarks.map((id) => (
              <li key={id} className="flex items-center gap-2">
                <Link href={`/lesson/${id}`} className="min-w-0 flex-1 rounded-xl px-3 py-2 hover:bg-subtle">
                  <span className="block truncate font-bold">{title(id)}</span>
                  <span className="block truncate text-caption font-semibold text-fg-3">Unit {unit(id)?.number}: {unit(id)?.title}</span>
                </Link>
                <button type="button" onClick={() => write(BM, bookmarks.filter((x) => x !== id))} className="grid size-8 place-items-center rounded-lg text-fg-3 hover:text-bad" aria-label="Remove bookmark">
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="glass grid gap-2 rounded-2xl p-6 text-center">
            <NotebookPen className="mx-auto size-8 text-ink" aria-hidden />
            <p className="text-fg-2">Tap the bookmark on any lesson in the path to keep it here.</p>
          </div>
        )}
      </aside>
    </div>
  );
}

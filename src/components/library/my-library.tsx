"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Trash2, Upload } from "lucide-react";
import GlassFolder, { type ArtRecipe, type FolderFile } from "@/components/ui/glass-folder-cards";
import { useTheme } from "@/components/shell/preview";
import { useToast } from "@/components/ui/overlays";
import { deleteMyBook, listMyBooks, onMyBooksChange, saveMyBook, type MyBook } from "@/lib/my-books";
import { ACCEPT, importBook } from "@/lib/book-import";
import { BookCover } from "./book-cover";

/** The Wisdawn colours, folded like ink in water, for the folder's back panel. */
const ART: ArtRecipe = { style: "marble", colors: ["#070b2e", "#16207a", "#3d5cff", "#0d1450", "#1fb0ff", "#bfe9ff", "#ffd23f"], scale: 0.7, warp: 3.2, angle: 0.6, gloss: 0.5, veins: 0.4 };

/**
 * "My books": a glass folder holding the books you add yourself. Download a book
 * from anywhere (Project Gutenberg, Standard Ebooks, your own files), drop it in,
 * and it opens in the Wisdawn reader with page turns, read-aloud and speaking practice.
 */
export function MyLibrary() {
  const router = useRouter();
  const { dark } = useTheme();
  const { toast } = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [books, setBooks] = useState<MyBook[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);

  const refresh = useCallback(() => {
    listMyBooks()
      .then(setBooks)
      .catch(() => setBooks([]));
  }, []);
  useEffect(() => {
    refresh();
    return onMyBooksChange(refresh);
  }, [refresh]);

  const add = async (files: FileList | File[]) => {
    for (const file of Array.from(files)) {
      setBusy(file.name);
      try {
        const book = await importBook(file);
        await saveMyBook(book);
        toast({ title: `Added “${book.title}”`, body: `${book.words.toLocaleString("en-GB")} words, ready to read`, tone: "ok" });
      } catch (e) {
        toast({ title: `Couldn’t open ${file.name}`, body: e instanceof Error ? e.message : "Try another file.", tone: "warn" });
      }
    }
    setBusy(null);
  };

  const files: FolderFile[] = useMemo(() => (books ?? []).map((b) => ({ name: b.title, meta: `${b.source} · ${Math.max(1, Math.round(b.words / 220))} min` })), [books]);

  return (
    <section aria-labelledby="mine-h" className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="mine-h" className="font-display text-h2 font-[600]">
            My books
          </h2>
          <p className="max-w-[60ch] text-fg-2">Download any book (for example from Project Gutenberg or Standard Ebooks) and add it here. EPUB, PDF, TXT, HTML and Markdown all open in the Wisdawn reader, with page turns, read-aloud and speaking practice. Your books stay on this device.</p>
        </div>
        <button type="button" onClick={() => input.current?.click()} className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-5 font-bold text-white shadow-[0_4px_0_rgb(0_0_0/0.2)] active:translate-y-0.5">
          <Upload className="size-5" aria-hidden /> Add a book
        </button>
        <input ref={input} type="file" accept={ACCEPT} multiple className="sr-only" onChange={(e) => e.target.files && add(e.target.files).finally(() => (e.target.value = ""))} aria-label="Choose book files" />
      </div>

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
        className={"glass grid items-center gap-8 rounded-3xl p-6 md:grid-cols-[auto_1fr] " + (drag ? "ring-4 ring-ink/40" : "")}
      >
        <div className="flex justify-center">
          <GlassFolder
            label="My books"
            meta={busy ? `Adding ${busy.slice(0, 18)}…` : undefined}
            tone={dark ? "dark" : "light"}
            art={ART}
            seed={7}
            files={files}
            action="add"
            onAddClick={() => input.current?.click()}
            onFileSelect={(_, i) => books?.[i] && router.push(`/books/my?id=${encodeURIComponent(books[i].id)}`)}
            width={300}
          />
        </div>
        <div className="min-w-0">
          {books && books.length ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {books.map((b) => (
                <li key={b.id} className="flex items-center gap-3 rounded-2xl bg-subtle p-3">
                  <BookCover book={b} width={48} flat />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{b.title}</p>
                    <p className="truncate text-caption font-semibold text-fg-2">
                      {b.author} · {b.chapters.length} parts · {b.source}
                    </p>
                  </div>
                  <Link href={`/books/my?id=${encodeURIComponent(b.id)}`} className="grid size-10 place-items-center rounded-xl bg-brand text-white" aria-label={`Read ${b.title}`}>
                    <BookOpen className="size-4" aria-hidden />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      void deleteMyBook(b.id);
                      toast({ title: `Removed “${b.title}”`, tone: "info" });
                    }}
                    className="grid size-10 place-items-center rounded-xl text-fg-3 hover:bg-muted hover:text-bad"
                    aria-label={`Remove ${b.title}`}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="grid gap-2 text-fg-2">
              <p className="font-display text-h3 font-[600] text-fg">{books === null ? "Opening your library…" : "Your folder is empty"}</p>
              <p>Press + on the folder, the Add a book button, or drop files here. Try a free classic from gutenberg.org: choose “EPUB3” or “Plain Text UTF-8”.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

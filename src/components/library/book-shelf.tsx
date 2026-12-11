"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { BookOpen, Check, Clock } from "lucide-react";
import { bookWords, books, type Book } from "@/data/books";
import { BookCover } from "./book-cover";

const KEY = "wisdawn-books";
type Saved = Record<string, { page: number; total: number; finished?: boolean }>;
const useSaved = (): Saved => {
  const raw = useSyncExternalStore(
    (fn) => {
      window.addEventListener("storage", fn);
      return () => window.removeEventListener("storage", fn);
    },
    () => localStorage.getItem(KEY) ?? "{}",
    () => "{}",
  );
  try {
    return JSON.parse(raw) as Saved;
  } catch {
    return {};
  }
};

const levelNames: Record<Book["level"], string> = { A1: "Beginner", A2: "Elementary", B1: "Intermediate", Mine: "Your books" };

/** The library: classic books standing on wooden shelves, grouped by level. */
export function BookShelf() {
  const saved = useSaved();
  const current = books.find((b) => saved[b.id] && !saved[b.id].finished);
  return (
    <div className="grid gap-10">
      {current ? (
        <Link href={`/books/${current.id}`} className="glass group flex items-center gap-6 rounded-2xl p-5 transition-transform hover:-translate-y-0.5">
          <BookCover book={current} width={84} flat />
          <div className="min-w-0 flex-1">
            <p className="text-small font-bold text-fg-2">Continue reading</p>
            <p className="font-display text-h2 font-[600]">{current.title}</p>
            <p className="text-small font-semibold text-fg-2">{current.author}</p>
            <div className="mt-3 h-2 max-w-sm overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-[linear-gradient(90deg,#2ee6c5,#2f8cff)]" style={{ width: `${Math.round(((saved[current.id].page + 2) / saved[current.id].total) * 100)}%` }} />
            </div>
          </div>
          <span className="hidden h-12 items-center gap-2 rounded-xl bg-brand px-5 font-bold text-white shadow-[0_4px_0_rgb(0_0_0/0.2)] sm:inline-flex">
            <BookOpen className="size-5" aria-hidden /> Open
          </span>
        </Link>
      ) : null}
      {(["A1", "A2", "B1"] as const).map((level) => (
        <section key={level} aria-label={`Level ${level}`}>
          <h2 className="mb-4 font-display text-h2 font-[600]">
            {level} <span className="text-body font-semibold text-fg-2">{levelNames[level]}</span>
          </h2>
          <div className="shelf">
            <div className="shelf-niche flex flex-wrap items-end gap-x-10 px-8 pt-8">
              {books
                .filter((b) => b.level === level)
                .map((b) => {
                  const st = saved[b.id];
                  return (
                    <Link key={b.id} href={`/books/${b.id}`} className="group relative flex w-[150px] justify-center" aria-label={`${b.title} by ${b.author}`}>
                      <BookCover book={b} width={128} className="transition-transform duration-500 group-hover:-translate-y-3" />
                      {st?.finished ? (
                        <span className="absolute -right-1 -top-3 z-10 grid size-8 place-items-center rounded-full bg-ok-strong text-white shadow-lg" title="Finished">
                          <Check className="size-4" aria-hidden />
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
            </div>
            <div className="shelf-plank" aria-hidden />
            <div className="flex flex-wrap gap-x-10 px-8 pt-4">
              {books
                .filter((b) => b.level === level)
                .map((b) => {
                  const minutes = Math.max(3, Math.round(bookWords(b) / 110));
                  return (
                    <Link key={b.id} href={`/books/${b.id}`} className="w-[150px] text-center">
                      <p className="font-bold leading-tight">{b.title}</p>
                      <p className="text-caption font-semibold text-fg-2">{b.author}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-caption font-semibold text-fg-3">
                        <Clock className="size-3" aria-hidden /> {minutes} min · {b.chapters.length} chapters
                      </p>
                    </Link>
                  );
                })}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

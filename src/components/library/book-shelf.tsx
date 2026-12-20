"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { BookOpen, Check, Clock } from "lucide-react";
import { bookWords, type Book } from "@/data/books";
import { courseBooks } from "@/data/course-books";
import { useActiveCourse } from "@/lib/active-course";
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

function CrownMark() {
  return (
    <svg viewBox="0 0 64 40" className="mx-auto h-10 w-16" aria-hidden>
      <defs>
        <linearGradient id="lib-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="1" stopColor="#d9981e" />
        </linearGradient>
      </defs>
      <path d="M6 34 L10 10 L22 22 L32 4 L42 22 L54 10 L58 34 Z" fill="url(#lib-gold)" stroke="#8a5a0b" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="6" y="32" width="52" height="5" rx="1.5" fill="#d9981e" />
      <circle cx="32" cy="4" r="2.6" fill="#fff1b8" />
      <circle cx="10" cy="10" r="2.2" fill="#fff1b8" />
      <circle cx="54" cy="10" r="2.2" fill="#fff1b8" />
    </svg>
  );
}

/** The library: a grand walnut bookcase, a shelf for each level, every title under its book. */
export function BookShelf() {
  const saved = useSaved();
  // The shelf follows the course: English readers for English, textbooks made from each course's own lessons for
  // every other course.
  const course = useActiveCourse();
  const books = courseBooks(course.id);
  const english = course.id === "english";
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
      {/* The grand bookcase: walnut, brass plates and a warm reading lamp */}
      <div className="library">
        <div className="library-crest">
          <CrownMark />
          <p className="font-serif-book text-h2 font-[700] tracking-wide text-[#f6e3b4]">The Wisdawn Library</p>
          <p className="text-small font-bold text-[#e7cf98]/80">{english ? "Classics for every level" : `${course.flag} ${course.name}: books from your course`}</p>
        </div>
        {(english ? (["A1", "A2", "B1"] as const) : (["A1", "A2"] as const)).filter((level) => books.some((b) => b.level === level)).map((level) => (
          <section key={level} aria-label={english ? `Level ${level}` : course.name} className="library-shelf">
            <p className="library-plate">
              {english ? `${level} · ${levelNames[level]}` : `${course.name} textbooks`}
            </p>
            <ul className="library-row">
              {books
                .filter((b) => b.level === level)
                .map((b) => {
                  const st = saved[b.id];
                  const minutes = Math.max(3, Math.round(bookWords(b) / 110));
                  return (
                    <li key={b.id} className="library-book">
                      <Link href={`/books/${b.id}`} className="group grid justify-items-center gap-3" aria-label={`${b.title} by ${b.author}`}>
                        <span className="relative flex h-[200px] items-end">
                          <BookCover book={b} width={120} className="transition-transform duration-500 group-hover:-translate-y-2" />
                          {st?.finished ? (
                            <span className="absolute -right-2 -top-2 z-10 grid size-8 place-items-center rounded-full bg-ok-strong text-white shadow-lg" title="Finished">
                              <Check className="size-4" aria-hidden />
                            </span>
                          ) : null}
                        </span>
                        <span className="library-board" aria-hidden />
                        <span className="w-[150px] text-center">
                          <span className="block font-serif-book text-[17px] font-[700] leading-tight text-[#fbeed3]">{b.title}</span>
                          <span className="block text-caption font-semibold text-[#e7cf98]/85">{b.author}</span>
                          <span className="mt-1 inline-flex items-center gap-1 text-caption font-semibold text-[#e7cf98]/70">
                            <Clock className="size-3" aria-hidden /> {minutes} min
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

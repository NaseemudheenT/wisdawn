"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ArrowLeft, Bookmark as BookmarkIcon, ChevronLeft, ChevronRight, Download, Highlighter, ListOrdered, Mic, Minus, NotebookPen, Pause, Play, Plus, Search, Trash2, Volume2, X } from "lucide-react";
import { exportNotes, marksIn, readNotes, searchBook, writeNotes, type HighlightColor, type ReaderNotes } from "@/lib/reader-notes";
import { SpeakPractice } from "./speak-practice";
import { addWord, logActivity } from "@/lib/learner-store";
import { useToast } from "@/components/ui/overlays";
import { cn } from "@/lib/cn";
import type { Book } from "@/data/books";
import { confetti } from "@/lib/confetti";
import { BookCover } from "./book-cover";
import { speak, speechState, stopSpeech, subscribeSpeech } from "@/lib/speech";

/**
 * A real book in the middle of the page: two paper pages on a hard cover, a spine
 * shadow and page edges. Pages turn in 3D with a paper sound. "Read aloud" reads
 * the spread in a British voice, lighting up each word, and turns the page by itself.
 * Tap any word to hear it and see what it means. Your page is remembered.
 * Like an e-reader: select text to highlight it in four colours and add a note, bookmark pages, search the whole
 * book, read on paper, sepia or night pages, see the minutes left in the chapter, and swipe to turn pages.
 * Highlights, notes and bookmarks stay on this device and can be saved as a text file.
 */
const HL: Record<HighlightColor, string> = { yellow: "bg-[#ffe26a]/60", green: "bg-[#9be7a5]/60", blue: "bg-[#9fd0ff]/60", pink: "bg-[#ffc58a]/60" };
type ReaderTheme = "paper" | "sepia" | "night";
const THEME_KEY = "wisdawn-reader-theme";
/** The time a note is made (kept out of render so the component stays pure). */
const stamp = () => Date.now();

type Page = { kind: "title" } | { kind: "text"; chapter: number; heading?: string; paras: string[]; end?: boolean };

const SIZES = { sm: { cap: 940, cls: "text-[15px] leading-[1.75]" }, md: { cap: 760, cls: "text-[17px] leading-[1.8]" }, lg: { cap: 560, cls: "text-[20px] leading-[1.8]" } } as const;
type Size = keyof typeof SIZES;

function paginate(book: Book, cap: number): Page[] {
  const pages: Page[] = [{ kind: "title" }];
  book.chapters.forEach((ch, ci) => {
    let page: Extract<Page, { kind: "text" }> = { kind: "text", chapter: ci, heading: ch.title, paras: [] };
    let used = 160;
    const push = () => {
      pages.push(page);
      page = { kind: "text", chapter: ci, paras: [] };
      used = 0;
    };
    for (const para of ch.paragraphs) {
      if (used + para.length <= cap) {
        page.paras.push(para);
        used += para.length + 60;
        continue;
      }
      const sentences = para.match(/[^.!?”]+[.!?]+[”"]?\s*|[^.!?]+$/g) ?? [para];
      let chunk = "";
      for (const s of sentences) {
        if (used + chunk.length + s.length > cap && chunk) {
          page.paras.push(chunk.trim());
          push();
          chunk = "";
        }
        chunk += s;
      }
      if (chunk.trim()) {
        page.paras.push(chunk.trim());
        used += chunk.length + 60;
      }
    }
    page.end = true;
    pages.push(page);
  });
  return pages;
}

/* Saved place in each book */
const SAVE_KEY = "wisdawn-books";
type Saved = Record<string, { page: number; total: number; finished?: boolean }>;
export function readSaved(): Saved {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY) ?? "{}") as Saved;
  } catch {
    return {};
  }
}
function save(id: string, page: number, total: number, finished?: boolean) {
  const all = readSaved();
  all[id] = { page, total, finished: finished || all[id]?.finished };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(all));
  } catch {}
}

const mq = "(min-width: 1024px)";
const useWide = () =>
  useSyncExternalStore(
    (fn) => {
      const m = window.matchMedia(mq);
      m.addEventListener("change", fn);
      return () => m.removeEventListener("change", fn);
    },
    () => window.matchMedia(mq).matches,
    () => true,
  );

/** A short paper rustle for page turns, made with the Web Audio API. */
let audio: AudioContext | null = null;
function rustle() {
  try {
    audio ??= new AudioContext();
    const ctx = audio;
    const len = ctx.sampleRate * 0.45;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / len) ** 2;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 2600;
    f.Q.value = 0.6;
    const g = ctx.createGain();
    g.gain.value = 0.16;
    src.connect(f).connect(g).connect(ctx.destination);
    src.start();
  } catch {}
}

type Reading = { page: number; para: number; char: number } | null;

function Words({ text, active, char, onWord, marks = [] }: { text: string; active: boolean; char: number; onWord: (w: string, el: HTMLElement) => void; marks?: { start: number; end: number; color: HighlightColor }[] }) {
  const markAt = (a: number, b: number) => marks.find((m) => a < m.end && b > m.start);
  const tokens = useMemo(() => {
    const out: { t: string; start: number; word: boolean }[] = [];
    const re = /([A-Za-zÀ-ɏ'’-]+)|([^A-Za-zÀ-ɏ'’-]+)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) out.push({ t: m[0], start: m.index, word: Boolean(m[1]) });
    return out;
  }, [text]);
  return (
    <>
      {tokens.map((tk, i) =>
        tk.word ? (
          <span
            key={i}
            role="button"
            tabIndex={-1}
            onClick={(e) => onWord(tk.t, e.currentTarget)}
            className={cn("cursor-pointer rounded-[3px] transition-colors hover:bg-[#f3d27a]/40", markAt(tk.start, tk.start + tk.t.length) && HL[markAt(tk.start, tk.start + tk.t.length)!.color], active && char >= tk.start && char < tk.start + tk.t.length && "bg-[#ffd75e]/70 shadow-[0_0_0_2px_rgb(255_215_94/0.7)]")}
          >
            {tk.t}
          </span>
        ) : (
          <span key={i} className={markAt(tk.start, tk.start + tk.t.length) ? HL[markAt(tk.start, tk.start + tk.t.length)!.color] : undefined}>
            {tk.t}
          </span>
        ),
      )}
    </>
  );
}

export function BookReader({ book }: { book: Book }) {
  const wide = useWide();
  const [size, setSize] = useState<Size>("md");
  const pages = useMemo(() => paginate(book, SIZES[size].cap), [book, size]);
  const per = wide ? 2 : 1;
  const [index, setIndex] = useState(0); // first page shown
  const [flip, setFlip] = useState<null | "next" | "prev">(null);
  const [reading, setReading] = useState<Reading>(null);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(0.95);
  const [word, setWord] = useState<{ w: string; x: number; y: number; meaning?: string; loading?: boolean } | null>(null);
  const [toc, setToc] = useState(false);
  const [practice, setPractice] = useState(false);
  const [notes, setNotes] = useState<ReaderNotes>({ highlights: [], bookmarks: [] });
  const [panel, setPanel] = useState<null | "notes" | "search">(null);
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<ReaderTheme>("paper");
  const [sel, setSel] = useState<{ text: string; chapter: number; x: number; y: number } | null>(null);
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => {
      setNotes(readNotes(book.id));
      try {
        const v = localStorage.getItem(THEME_KEY);
        if (v === "sepia" || v === "night" || v === "paper") setTheme(v);
      } catch {}
    }, 0);
    return () => window.clearTimeout(t);
  }, [book.id]);
  const saveNotes = (n: ReaderNotes) => {
    setNotes(n);
    writeNotes(book.id, n);
  };
  const chooseTheme = (t: ReaderTheme) => {
    setTheme(t);
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {}
  };
  const { toast } = useToast();
  const playingRef = useRef(false);
  const turningRef = useRef(false);
  const restored = useRef(false);

  // Restore the saved page once.
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const saved = readSaved()[book.id];
    if (saved && saved.page > 0) {
      const id = window.setTimeout(() => setIndex(Math.min(saved.page - (saved.page % per), pages.length - 1)), 0);
      return () => window.clearTimeout(id);
    }
  }, [book.id, pages.length, per]);

  const start = index - (index % per);
  const visible = Array.from({ length: per }, (_, i) => start + i);
  const atEnd = start + per >= pages.length;

  useEffect(() => {
    if (start > 0) save(book.id, start, pages.length, atEnd);
  }, [book.id, start, pages.length, atEnd]);

  /** Time to actually read the last spread (at a quick 300 words a minute) before it counts. */
  const readDelay = (shown: { paras: string[] }[]) => {
    const w = shown.reduce((n, p) => n + p.paras.join(" ").split(/\s+/).length, 0);
    return Math.min(40000, Math.max(4000, (w / 300) * 60000));
  };
  // Finishing a chapter counts as reading practice: XP and study time, once per chapter.
  useEffect(() => {
    const shown = visible.map((p) => pages[p]).filter((p): p is Extract<Page, { kind: "text" }> => Boolean(p) && p.kind === "text");
    const ended = shown.find((p) => p.end);
    if (!ended) return;
    const ch = book.chapters[ended.chapter];
    const words = ch.paragraphs.join(" ").split(/\s+/).length;
    const id = window.setTimeout(() => {
      if (logActivity({ key: `read-${book.id}-${ended.chapter}`, title: `Read: ${book.title}, ${ch.title}`, xp: Math.min(30, 5 + Math.round(words / 60)), seconds: Math.round((words / 120) * 60) })) {
        toast({ title: `Chapter finished: +${Math.min(30, 5 + Math.round(words / 60))} XP`, body: ch.title, tone: "ok" });
      }
    }, readDelay(shown));
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the spread changes
  }, [start, pages]);

  const turn = useCallback(
    (dir: "next" | "prev") => {
      if (flip) return;
      if (dir === "next" && start + per >= pages.length) return;
      if (dir === "prev" && start === 0) return;
      setWord(null);
      rustle();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const go = () => setIndex(dir === "next" ? start + per : Math.max(0, start - per));
      if (reduce) {
        go();
        return;
      }
      setFlip(dir);
      window.setTimeout(() => {
        go();
        setFlip(null);
      }, 820);
    },
    [flip, start, per, pages.length],
  );

  // Keyboard: arrows turn pages.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") turn("next");
      if (e.key === "ArrowLeft") turn("prev");
      if (e.key === "Escape") setWord(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [turn]);

  // Finishing the book.
  const celebrated = useRef(false);
  useEffect(() => {
    if (atEnd && !celebrated.current && pages.length > 2) {
      celebrated.current = true;
      save(book.id, start, pages.length, true);
      confetti({ y: 0.35, count: 120 });
    }
  }, [atEnd, book.id, pages.length, start]);

  /* Read aloud --------------------------------------------------------- */
  const stopReading = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
    setReading(null);
    stopSpeech();
  }, []);
  useEffect(() => stopReading, [stopReading]);

  // Reads one paragraph, then the next; turns the page at the end of a spread.
  const readRef = useRef<(pageNo: number, paraNo: number) => void>(() => {});
  useEffect(() => {
    const readFrom = (pageNo: number, paraNo: number) => {
      const page = pages[pageNo];
      if (!playingRef.current) return;
      if (!page) {
        stopReading();
        return;
      }
      if (page.kind === "title" || paraNo >= page.paras.length) {
        const nextPage = pageNo + 1;
        const lastVisible = (pageNo - (pageNo % per)) + per - 1;
        if (pageNo >= lastVisible && nextPage < pages.length) {
          turn("next");
          turningRef.current = true;
          window.setTimeout(() => {
            turningRef.current = false;
            readFrom(nextPage, 0);
          }, 950);
        } else readFrom(nextPage, 0);
        return;
      }
      const text = (paraNo === 0 && page.heading ? `${page.heading}. ` : "") + page.paras[paraNo];
      const offset = paraNo === 0 && page.heading ? page.heading.length + 2 : 0;
      setReading({ page: pageNo, para: paraNo, char: -1 });
      const ok = speak(text, {
        rate,
        accent: "en-GB",
        label: book.title,
        onBoundary: (c) => setReading({ page: pageNo, para: paraNo, char: c - offset }),
        onEnd: () => readFrom(pageNo, paraNo + 1),
      });
      if (!ok) stopReading();
    };
    readRef.current = readFrom;
  }, [book.title, pages, per, rate, stopReading, turn]);

  // Stopped from the floating player (or anything else): the reader stops too.
  useEffect(
    () =>
      subscribeSpeech(() => {
        window.setTimeout(() => {
          if (playingRef.current && !turningRef.current && speechState() === "idle") {
            playingRef.current = false;
            setPlaying(false);
            setReading(null);
          }
        }, 60);
      }),
    [],
  );

  const togglePlay = () => {
    if (playingRef.current) {
      stopReading();
      return;
    }
    playingRef.current = true;
    setPlaying(true);
    const first = visible.find((p) => pages[p] && pages[p].kind === "text") ?? start;
    readRef.current(first, 0);
  };

  /* Tap a word ---------------------------------------------------------- */
  const onWord = async (w: string, el: HTMLElement) => {
    if (playingRef.current) return;
    if ((window.getSelection()?.toString().trim().length ?? 0) > 1) return;
    const r = el.getBoundingClientRect();
    const clean = w.replace(/[’']s$/i, "").replace(/[’']/g, "'").toLowerCase();
    setWord({ w: clean, x: r.left + r.width / 2, y: r.bottom + 8, loading: true });
    speak(clean, { rate: 0.85, accent: "en-GB" });
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`);
      const data = (await res.json()) as { meanings?: { partOfSpeech: string; definitions: { definition: string }[] }[] }[];
      const m = Array.isArray(data) ? data[0]?.meanings?.[0] : undefined;
      setWord((cur) => (cur && cur.w === clean ? { ...cur, loading: false, meaning: m ? `${m.partOfSpeech}: ${m.definitions[0].definition}` : "No meaning found. Try the dictionary." } : cur));
    } catch {
      setWord((cur) => (cur && cur.w === clean ? { ...cur, loading: false, meaning: "Meanings need an internet connection." } : cur));
    }
  };

  /* Rendering ------------------------------------------------------------ */
  const renderPage = (pageNo: number, side: "left" | "right"): ReactNode => {
    const page = pages[pageNo];
    if (!page) return <div className="paper-blank" />;
    const number = pageNo;
    if (page.kind === "title")
      return (
        <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
          <BookCover book={book} width={120} flat />
          <div>
            <p className="font-serif-book text-[28px] font-bold leading-tight text-[var(--rd-title)]">{book.title}</p>
            <p className="mt-2 font-serif-book text-[17px] italic text-[var(--rd-soft)]">{book.author}</p>
          </div>
          <p className="max-w-[30ch] font-serif-book text-[15px] leading-relaxed text-[var(--rd-blurb)]">{book.blurb}</p>
          <p className="rounded-full border border-[var(--rd-rule)] px-3 py-1 text-[12px] font-bold tracking-wide text-[var(--rd-label)]">{book.level === "Mine" ? "Your book · from your library" : `Level ${book.level} · Retold for learners`}</p>
        </div>
      );
    return (
      <div className={cn("relative flex h-full flex-col", SIZES[size].cls)} data-chapter={page.chapter}>
        {marked(page) ? <span className="absolute -right-3 -top-9 h-12 w-6 bg-[#c0392b] [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)] sm:-right-5" aria-label="Bookmarked page" role="img" /> : null}
        {page.heading ? (
          <div className="mb-5 text-center">
            <p className="font-serif-book text-[13px] font-bold uppercase tracking-[0.18em] text-[var(--rd-muted)]">Chapter {page.chapter + 1}</p>
            <h2 className="mt-1 font-serif-book text-[26px] font-bold leading-tight text-[var(--rd-title)]">{page.heading}</h2>
            <div className="mx-auto mt-3 h-px w-16 bg-[var(--rd-rule)]" />
          </div>
        ) : null}
        <div className="flex-1 font-serif-book text-[var(--rd-ink)]">
          {page.paras.map((p, i) => {
            const active = reading?.page === pageNo && reading.para === i;
            return (
              <p key={i} className={cn("mb-3 text-justify [hyphens:auto]", i === 0 && page.heading && "first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-serif-book first-letter:text-[3.1em] first-letter:leading-[0.8] first-letter:text-[var(--rd-accent)]", active && "rounded-md bg-[#fff3c8]/60")}>
                <Words text={p} active={active} char={active ? reading!.char : -1} onWord={onWord} marks={marksIn(p, notes.highlights.filter((h) => h.chapter === page.chapter))} />
              </p>
            );
          })}
          {page.end ? <p className="mt-4 text-center font-serif-book text-[var(--rd-muted)]">❦</p> : null}
        </div>
        <p className={cn("mt-2 font-serif-book text-[13px] text-[var(--rd-muted)]", side === "left" ? "text-left" : "text-right")}>{number}</p>
      </div>
    );
  };

  const chapterStarts = useMemo(() => {
    const out: number[] = [];
    pages.forEach((p, i) => {
      if (p.kind === "text" && p.heading) out[p.chapter] = i;
    });
    return out;
  }, [pages]);
  const progress = Math.round(((start + per) / pages.length) * 100);
  const firstText = visible.map((p) => pages[p]).find((p): p is Extract<Page, { kind: "text" }> => Boolean(p) && p.kind === "text");
  const anchorOf = (p: Extract<Page, { kind: "text" }>) => p.paras[0]?.slice(0, 48) ?? "";
  function marked(p: Extract<Page, { kind: "text" }>) {
    const a = anchorOf(p);
    return notes.bookmarks.some((b) => b.chapter === p.chapter && a.startsWith(b.text.slice(0, 30)));
  }
  const findPage = (chapter: number, text: string) => {
    const probe = text.slice(0, 30);
    const i = pages.findIndex((p) => p.kind === "text" && p.chapter === chapter && p.paras.some((f) => f.includes(probe) || probe.includes(f.slice(0, 30))));
    return i >= 0 ? i : (chapterStarts[chapter] ?? 0);
  };
  const jump = (i: number) => {
    stopReading();
    setIndex(i);
    setPanel(null);
    rustle();
  };
  const toggleBookmark = () => {
    if (!firstText) return;
    if (marked(firstText)) {
      const a = anchorOf(firstText);
      saveNotes({ ...notes, bookmarks: notes.bookmarks.filter((b) => !(b.chapter === firstText.chapter && a.startsWith(b.text.slice(0, 30)))) });
      toast({ title: "Bookmark removed", tone: "info" });
    } else {
      saveNotes({ ...notes, bookmarks: [...notes.bookmarks, { id: crypto.randomUUID(), chapter: firstText.chapter, text: anchorOf(firstText), at: stamp() }] });
      toast({ title: "Page bookmarked", tone: "ok" });
    }
  };
  // Minutes left in this chapter and the book, at an easy 200 words a minute.
  const wordsAfter = (from: number, sameChapter: boolean) =>
    pages.slice(from).reduce((n, p) => (p.kind === "text" && (!sameChapter || p.chapter === firstText?.chapter) ? n + p.paras.join(" ").split(/\s+/).length : n), 0);
  const minsChapter = firstText ? Math.max(1, Math.round(wordsAfter(start + per, true) / 200)) : 0;
  const minsBook = Math.round(wordsAfter(start + per, false) / 200);
  const results = useMemo(() => (panel === "search" ? searchBook(book.chapters, query) : []), [panel, query, book.chapters]);
  // Select text on the page to highlight it.
  const onSelect = () => {
    const s = window.getSelection();
    const text = s?.toString().replace(/\s+/g, " ").trim() ?? "";
    if (!s || s.rangeCount === 0 || text.length < 3 || text.length > 600) return setSel(null);
    const node = s.anchorNode instanceof Element ? s.anchorNode : s.anchorNode?.parentElement;
    const ch = node?.closest("[data-chapter]")?.getAttribute("data-chapter");
    if (ch == null) return setSel(null);
    const r = s.getRangeAt(0).getBoundingClientRect();
    // Snap to whole words when the selection sits inside one paragraph.
    const para = node?.closest("p")?.textContent?.replace(/\s+/g, " ") ?? "";
    let full = text;
    const at = para.indexOf(text);
    if (at >= 0) {
      let a = at;
      let b = at + text.length;
      while (a > 0 && /[\p{L}\p{N}'’-]/u.test(para[a - 1])) a--;
      while (b < para.length && /[\p{L}\p{N}'’-]/u.test(para[b])) b++;
      full = para.slice(a, b);
    }
    setSel({ text: full, chapter: Number(ch), x: r.left + r.width / 2, y: r.top });
  };
  const addHighlight = (color: HighlightColor, withNote = false) => {
    if (!sel) return;
    const h = { id: crypto.randomUUID(), chapter: sel.chapter, text: sel.text, color, at: stamp() };
    saveNotes({ ...notes, highlights: [...notes.highlights, h] });
    window.getSelection()?.removeAllRanges();
    setSel(null);
    if (withNote) {
      setNoteFor(h.id);
      setPanel("notes");
    }
  };
  const downloadNotes = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([exportNotes(book.title, book.chapters, notes)], { type: "text/plain" }));
    a.download = `${book.title} notes.txt`.replace(/[^\p{L}\p{N} ._-]/gu, "");
    a.click();
  };

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col items-center gap-5">
      {/* Toolbar */}
      <div className="glass flex w-full flex-wrap items-center gap-2 rounded-2xl px-3 py-2">
        <Link href="/books" className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-small font-bold text-fg-2 hover:bg-subtle hover:text-fg">
          <ArrowLeft className="size-4" aria-hidden /> Library
        </Link>
        <div className="min-w-0 flex-1 px-2">
          <p className="truncate font-display text-body font-[600]">{book.title}</p>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-[linear-gradient(90deg,#2ee6c5,#2f8cff)] transition-[width] duration-700" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <button type="button" onClick={() => setToc((v) => !v)} aria-expanded={toc} className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-small font-bold hover:bg-subtle">
          <ListOrdered className="size-4" aria-hidden /> Chapters
        </button>
        <button type="button" onClick={() => setPanel(panel === "search" ? null : "search")} aria-expanded={panel === "search"} aria-label="Search this book" className="grid size-10 place-items-center rounded-xl hover:bg-subtle">
          <Search className="size-4" aria-hidden />
        </button>
        <button type="button" onClick={() => setPanel(panel === "notes" ? null : "notes")} aria-expanded={panel === "notes"} className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-small font-bold hover:bg-subtle">
          <NotebookPen className="size-4" aria-hidden /> Notes{notes.highlights.length + notes.bookmarks.length ? ` (${notes.highlights.length + notes.bookmarks.length})` : ""}
        </button>
        <button type="button" onClick={toggleBookmark} disabled={!firstText} aria-pressed={firstText ? marked(firstText) : false} aria-label={firstText && marked(firstText) ? "Remove bookmark" : "Bookmark this page"} className="grid size-10 place-items-center rounded-xl hover:bg-subtle disabled:opacity-40">
          <BookmarkIcon className={cn("size-4", firstText && marked(firstText) && "fill-[#c0392b] text-[#c0392b]")} aria-hidden />
        </button>
        <div className="flex items-center gap-1 rounded-xl bg-subtle p-1" role="group" aria-label="Page colour">
          {(["paper", "sepia", "night"] as const).map((t) => (
            <button key={t} type="button" onClick={() => chooseTheme(t)} aria-pressed={theme === t} aria-label={`${t[0].toUpperCase()}${t.slice(1)} pages`} title={`${t[0].toUpperCase()}${t.slice(1)}`} className={cn("size-8 rounded-lg border-2", theme === t ? "border-ink" : "border-transparent")} style={{ background: t === "paper" ? "#fbf6ea" : t === "sepia" ? "#efdfbd" : "#1d1f24" }} />
          ))}
        </div>
        <div className="flex items-center rounded-xl bg-subtle" role="group" aria-label="Text size">
          <button type="button" onClick={() => setSize(size === "lg" ? "md" : "sm")} disabled={size === "sm"} className="grid size-10 place-items-center rounded-xl hover:bg-muted disabled:opacity-40" aria-label="Smaller text">
            <Minus className="size-4" aria-hidden />
          </button>
          <span className="px-1 font-serif-book text-body font-bold">Aa</span>
          <button type="button" onClick={() => setSize(size === "sm" ? "md" : "lg")} disabled={size === "lg"} className="grid size-10 place-items-center rounded-xl hover:bg-muted disabled:opacity-40" aria-label="Larger text">
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
        <label className="flex items-center gap-2 rounded-xl bg-subtle px-3 text-small font-bold">
          <Volume2 className="size-4" aria-hidden />
          <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="h-10 bg-transparent font-bold focus:outline-none" aria-label="Reading speed">
            <option value={0.75}>Slow</option>
            <option value={0.95}>Normal</option>
            <option value={1.15}>Fast</option>
          </select>
        </label>
        <button type="button" onClick={() => { stopReading(); setPractice(true); }} className="inline-flex h-10 items-center gap-2 rounded-xl border-2 border-line px-3 text-small font-bold hover:border-line-strong" title="Read the page aloud and get feedback on each word">
          <Mic className="size-4" aria-hidden /> Speak
        </button>
        <button type="button" onClick={togglePlay} className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-small font-bold text-white shadow-[0_4px_0_rgb(0_0_0/0.2)] active:translate-y-0.5">
          {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          {playing ? "Pause" : "Read aloud"}
        </button>
      </div>

      {toc ? (
        <div className="glass w-full rounded-2xl p-3">
          <ol className="grid gap-1 sm:grid-cols-2">
            {book.chapters.map((c, i) => (
              <li key={c.title}>
                <button
                  type="button"
                  onClick={() => {
                    stopReading();
                    setIndex(chapterStarts[i] ?? 0);
                    setToc(false);
                    rustle();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-subtle"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink-soft text-caption font-bold text-ink-soft-fg">{i + 1}</span>
                  <span className="font-bold">{c.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {panel === "search" ? (
        <div className="glass grid w-full gap-2 rounded-2xl p-3">
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search this book" aria-label="Search this book" className="h-11 rounded-xl border-2 border-line bg-elevated px-3 font-semibold outline-none focus:border-ink" />
          {query.trim().length >= 2 ? <p className="text-caption font-bold text-fg-3">{results.length ? `${results.length}${results.length >= 50 ? "+" : ""} found` : "Not found in this book"}</p> : null}
          <ul className="grid max-h-72 gap-1 overflow-y-auto">
            {results.map((r, i) => (
              <li key={i}>
                <button type="button" onClick={() => jump(findPage(r.chapter, book.chapters[r.chapter].paragraphs[r.para].slice(Math.max(0, r.at - 10), r.at + 30)))} className="w-full rounded-xl px-3 py-2 text-left hover:bg-subtle">
                  <span className="text-caption font-bold text-ink">Chapter {r.chapter + 1}</span>
                  <span className="block text-small">{r.snippet}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {panel === "notes" ? (
        <div className="glass grid w-full gap-3 rounded-2xl p-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-h3 font-[650]">Your highlights, notes and bookmarks</h2>
            {notes.highlights.length || notes.bookmarks.length ? (
              <button type="button" onClick={downloadNotes} className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full bg-subtle px-3 text-small font-bold">
                <Download className="size-4" aria-hidden /> Save as a text file
              </button>
            ) : null}
          </div>
          {!notes.highlights.length && !notes.bookmarks.length ? <p className="text-small text-fg-2">Select any words on a page to highlight them or add a note. Use the bookmark button to keep your place.</p> : null}
          <ul className="grid max-h-96 gap-2 overflow-y-auto">
            {notes.bookmarks.map((b) => (
              <li key={b.id} className="flex items-center gap-2 rounded-xl bg-subtle/60 p-2">
                <BookmarkIcon className="size-4 shrink-0 fill-[#c0392b] text-[#c0392b]" aria-hidden />
                <button type="button" onClick={() => jump(findPage(b.chapter, b.text))} className="min-w-0 flex-1 truncate text-left text-small font-semibold">
                  Chapter {b.chapter + 1}: {b.text}…
                </button>
                <button type="button" aria-label="Delete bookmark" onClick={() => saveNotes({ ...notes, bookmarks: notes.bookmarks.filter((x) => x.id !== b.id) })} className="grid size-8 place-items-center rounded-full hover:bg-muted">
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
            {[...notes.highlights].sort((a, b) => a.chapter - b.chapter || a.at - b.at).map((h) => (
              <li key={h.id} className="grid gap-1.5 rounded-xl bg-subtle/60 p-2">
                <div className="flex items-start gap-2">
                  <span className={cn("mt-1 size-3 shrink-0 rounded-full", HL[h.color])} aria-hidden />
                  <button type="button" onClick={() => jump(findPage(h.chapter, h.text))} className="min-w-0 flex-1 text-left text-small">
                    <span className="text-caption font-bold text-ink">Chapter {h.chapter + 1}</span>
                    <span className="block font-serif-book">“{h.text}”</span>
                  </button>
                  <button type="button" aria-label="Delete highlight" onClick={() => saveNotes({ ...notes, highlights: notes.highlights.filter((x) => x.id !== h.id) })} className="grid size-8 place-items-center rounded-full hover:bg-muted">
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
                {noteFor === h.id ? (
                  <textarea
                    autoFocus
                    defaultValue={h.note ?? ""}
                    onBlur={(e) => {
                      saveNotes({ ...notes, highlights: notes.highlights.map((x) => (x.id === h.id ? { ...x, note: e.target.value.trim().slice(0, 1000) || undefined } : x)) });
                      setNoteFor(null);
                    }}
                    rows={2}
                    aria-label="Your note"
                    placeholder="Your note"
                    className="rounded-lg border-2 border-line bg-elevated p-2 text-small outline-none focus:border-ink"
                  />
                ) : h.note ? (
                  <button type="button" onClick={() => setNoteFor(h.id)} className="rounded-lg bg-elevated px-2 py-1.5 text-left text-small">
                    {h.note}
                  </button>
                ) : (
                  <button type="button" onClick={() => setNoteFor(h.id)} className="justify-self-start text-caption font-bold text-ink">
                    Add a note
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* The book */}
      <div
        className="book-stage relative w-full"
        data-reader={theme}
        onMouseUp={() => window.setTimeout(onSelect, 0)}
        onKeyUp={(e) => e.shiftKey && onSelect()}
        onTouchEnd={() => window.setTimeout(onSelect, 300)}
        onPointerDown={(e) => {
          if (e.pointerType === "touch") swipe.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const st = swipe.current;
          swipe.current = null;
          if (!st || (window.getSelection()?.toString().length ?? 0) > 0) return;
          const dx = e.clientX - st.x;
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - st.y) * 1.5) turn(dx < 0 ? "next" : "prev");
        }}
      >
        <div className={cn("book relative mx-auto", per === 2 ? "book-spread" : "book-single")}>
          <div className="book-board" aria-hidden style={{ "--board-from": book.cover.from, "--board-to": book.cover.to } as React.CSSProperties} />
          <div className="book-edges" aria-hidden />
          <div className="relative grid h-full" style={{ gridTemplateColumns: `repeat(${per}, minmax(0, 1fr))` }}>
            {visible.map((p, i) => {
              // Under a turning leaf, show the page that will be revealed.
              let shown = p;
              if (flip === "next" && per === 2 && i === 1) shown = start + 3;
              if (flip === "prev" && per === 2 && i === 0) shown = start - 2;
              if (flip === "next" && per === 1) shown = start + 1;
              if (flip === "prev" && per === 1) shown = start - 1;
              return (
                <div key={i} className={cn("paper relative overflow-hidden px-9 py-9 sm:px-11", per === 2 ? (i === 0 ? "paper-left" : "paper-right") : "paper-single")}>
                  {renderPage(shown, per === 2 && i === 0 ? "left" : "right")}
                </div>
              );
            })}
            {per === 2 ? <div className="book-spine" aria-hidden /> : null}
          </div>
          {flip && per === 2 ? (
            <div className={cn("leaf", flip === "next" ? "leaf-next" : "leaf-prev")} aria-hidden>
              <div className={cn("leaf-face paper px-11 py-9", flip === "next" ? "paper-right" : "paper-left")}>{renderPage(flip === "next" ? start + 1 : start, flip === "next" ? "right" : "left")}</div>
              <div className={cn("leaf-face leaf-back paper px-11 py-9", flip === "next" ? "paper-left" : "paper-right")}>{renderPage(flip === "next" ? start + 2 : start - 1, flip === "next" ? "left" : "right")}</div>
            </div>
          ) : null}
          {flip && per === 1 ? (
            <div className={cn("leaf leaf-single", flip === "next" ? "leaf-next" : "leaf-prev")} aria-hidden>
              <div className="leaf-face paper paper-single px-9 py-9">{renderPage(flip === "next" ? start : start - 1, "right")}</div>
              <div className="leaf-face leaf-back paper paper-single" />
            </div>
          ) : null}
        </div>

        <button type="button" onClick={() => turn("prev")} disabled={start === 0 || Boolean(flip)} className="book-nav left-0" aria-label="Previous page">
          <ChevronLeft className="size-6" aria-hidden />
        </button>
        <button type="button" onClick={() => turn("next")} disabled={atEnd || Boolean(flip)} className="book-nav right-0" aria-label="Next page">
          <ChevronRight className="size-6" aria-hidden />
        </button>
      </div>

      <p className="text-center text-small font-semibold text-fg-2">
        {atEnd ? "You finished the book. Wonderful reading!" : firstText ? `${minsChapter} min left in this chapter · ${minsBook >= 60 ? `${Math.floor(minsBook / 60)} h ${minsBook % 60} min` : `${minsBook} min`} left in the book` : "Tap any word to hear it and see its meaning. Select words to highlight them."}
      </p>

      {sel ? (
        <div className="fixed z-50 flex -translate-x-1/2 -translate-y-full items-center gap-1 rounded-full bg-[#1c1c28] p-1.5 text-white shadow-xl" style={{ left: sel.x, top: Math.max(8, sel.y - 10) }} role="toolbar" aria-label="Highlight">
          <Highlighter className="mx-1 size-4" aria-hidden />
          {(Object.keys(HL) as HighlightColor[]).map((c) => (
            <button key={c} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => addHighlight(c)} aria-label={`Highlight ${c === "pink" ? "orange" : c}`} className={cn("size-7 rounded-full ring-2 ring-white/30", HL[c].replace("/60", ""))} />
          ))}
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => addHighlight("yellow", true)} className="h-7 rounded-full px-3 text-small font-bold hover:bg-white/15">
            Note
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setSel(null)} aria-label="Close" className="grid size-7 place-items-center rounded-full hover:bg-white/15">
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}

      {practice ? (
        <SpeakPractice
          title="Read aloud and get feedback"
          passages={visible.flatMap((p) => (pages[p] && pages[p].kind === "text" ? (pages[p] as Extract<Page, { kind: "text" }>).paras : [])).filter((t) => t.split(/\s+/).length > 3)}
          onClose={() => setPractice(false)}
        />
      ) : null}

      {word ? (
        <div className="fixed z-50 w-72 -translate-x-1/2 animate-rise rounded-2xl border border-line bg-elevated p-4 shadow-[var(--shadow-3)]" style={{ left: Math.min(Math.max(word.x, 160), (typeof window !== "undefined" ? window.innerWidth : 1200) - 160), top: word.y }} role="dialog" aria-label={`Meaning of ${word.w}`}>
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-h3 font-[600]">{word.w}</p>
            <button type="button" onClick={() => setWord(null)} className="grid size-8 place-items-center rounded-full hover:bg-subtle" aria-label="Close">
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <p className="mt-1 text-small text-fg-2">{word.loading ? "Looking it up…" : word.meaning}</p>
          <div className="mt-2 flex items-center gap-4">
            <button type="button" onClick={() => { if (addWord(word.w)) toast({ title: `Saved “${word.w}” to My words`, tone: "ok" }); else toast({ title: "Already in My words", tone: "info" }); }} className="text-small font-bold text-ink hover:underline">
              Save word
            </button>
            <Link href={`/dictionary?q=${encodeURIComponent(word.w)}`} className="text-small font-bold text-ink hover:underline">
              Open in dictionary
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

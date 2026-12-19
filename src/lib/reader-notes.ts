/**
 * Highlights, notes and bookmarks for the book reader, kept on this device per book. Places are stored by chapter
 * and a piece of the text, not by page number, so they survive a change of text size (which re-flows the pages).
 */
export type HighlightColor = "yellow" | "green" | "blue" | "pink";
export type Highlight = { id: string; chapter: number; text: string; color: HighlightColor; note?: string; at: number };
export type Bookmark = { id: string; chapter: number; text: string; at: number };
export type ReaderNotes = { highlights: Highlight[]; bookmarks: Bookmark[] };

const key = (bookId: string) => `wisdawn-reader:${bookId}`;
export function readNotes(bookId: string): ReaderNotes {
  try {
    const v = JSON.parse(localStorage.getItem(key(bookId)) ?? "null") as ReaderNotes | null;
    return { highlights: Array.isArray(v?.highlights) ? v.highlights : [], bookmarks: Array.isArray(v?.bookmarks) ? v.bookmarks : [] };
  } catch {
    return { highlights: [], bookmarks: [] };
  }
}
export function writeNotes(bookId: string, n: ReaderNotes) {
  try {
    localStorage.setItem(key(bookId), JSON.stringify(n));
  } catch {}
}

/**
 * Where a highlight falls inside one fragment of a paragraph (the reader splits long paragraphs across pages).
 * Returns character ranges in the fragment, or nothing.
 */
export function marksIn(fragment: string, highlights: Pick<Highlight, "text" | "color">[]) {
  const out: { start: number; end: number; color: HighlightColor }[] = [];
  for (const h of highlights) {
    const t = h.text;
    if (t.length < 2) continue;
    const i = fragment.indexOf(t);
    if (i >= 0) {
      out.push({ start: i, end: i + t.length, color: h.color });
      continue;
    }
    if (t.includes(fragment)) {
      out.push({ start: 0, end: fragment.length, color: h.color });
      continue;
    }
    // The highlight starts in this fragment and runs on to the next page, or began on the page before.
    for (let n = Math.min(t.length - 1, fragment.length); n >= 12; n--) {
      if (fragment.endsWith(t.slice(0, n))) {
        out.push({ start: fragment.length - n, end: fragment.length, color: h.color });
        break;
      }
      if (fragment.startsWith(t.slice(t.length - n))) {
        out.push({ start: 0, end: n, color: h.color });
        break;
      }
    }
  }
  return out;
}

/** Find every place a phrase appears in a book: chapter, paragraph and a snippet around it. */
export function searchBook(chapters: { title: string; paragraphs: string[] }[], query: string, limit = 50) {
  const q = query.trim().toLowerCase();
  const out: { chapter: number; para: number; snippet: string; at: number }[] = [];
  if (q.length < 2) return out;
  chapters.forEach((ch, ci) =>
    ch.paragraphs.forEach((p, pi) => {
      const low = p.toLowerCase();
      let i = low.indexOf(q);
      while (i >= 0 && out.length < limit) {
        const a = Math.max(0, i - 40);
        const b = Math.min(p.length, i + q.length + 40);
        out.push({ chapter: ci, para: pi, snippet: `${a > 0 ? "…" : ""}${p.slice(a, b)}${b < p.length ? "…" : ""}`, at: i });
        i = low.indexOf(q, i + q.length);
      }
    }),
  );
  return out;
}

/** Notes as plain text, in the spirit of an e-reader's clippings file. */
export function exportNotes(title: string, chapters: { title: string }[], n: ReaderNotes) {
  const lines = [`${title}: highlights and notes`, ""];
  for (const h of [...n.highlights].sort((a, b) => a.chapter - b.chapter || a.at - b.at)) {
    lines.push(`Chapter ${h.chapter + 1}, ${chapters[h.chapter]?.title ?? ""}`, `“${h.text}”`);
    if (h.note) lines.push(`Note: ${h.note}`);
    lines.push("");
  }
  if (n.bookmarks.length) {
    lines.push("Bookmarks");
    for (const b of n.bookmarks) lines.push(`- Chapter ${b.chapter + 1}: ${b.text}…`);
  }
  return lines.join("\n");
}

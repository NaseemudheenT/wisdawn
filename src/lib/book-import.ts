"use client";

/**
 * Turns a book file into chapters and paragraphs for the Wisdawn reader.
 * EPUB (the usual e-book format), PDF and plain-text books (including Project Gutenberg
 * files). Everything happens in the browser; nothing is uploaded.
 */
import type { BookChapter } from "@/data/books";
import type { MyBook } from "./my-books";

/**
 * Only books: EPUB, PDF and plain-text books. The picker on phones and laptops shows just these types, and every
 * file is checked by its contents too (a renamed photo or a short form is refused with a clear message).
 */
export const ACCEPT = ".epub,.pdf,.txt,application/epub+zip,application/pdf,text/plain";
export const MAX_BYTES = 40 * 1024 * 1024;
/** Fewer words than this is a document, not a book. */
export const MIN_WORDS = 400;

/** Covers in Wisdawn's own colours (dawn, sky, royal, mint, rose, night), so every added book looks at home. */
const COVERS: Omit<MyBook["cover"], "motif">[] = [
  { from: "#ffb020", to: "#e2561c", ink: "#fff6e0" },
  { from: "#1fa8f0", to: "#3552f0", ink: "#fff4c8" },
  { from: "#6a4bf0", to: "#2a1f86", ink: "#ffd98a" },
  { from: "#14a38b", to: "#0f4c5c", ink: "#fff1c4" },
  { from: "#4fd1ff", to: "#b8551a", ink: "#fff6ee" },
  { from: "#2c3b86", to: "#070d33", ink: "#ffe08a" },
];

/** A cover picture that fits the book, from words in its title and opening pages. */
function motifFor(text: string): MyBook["cover"]["motif"] {
  const t = text.toLowerCase();
  const pick: [RegExp, MyBook["cover"]["motif"]][] = [
    [/\b(sea|ship|sail|voyage|island|whale|captain|pirate)/, "ship"],
    [/\b(ghost|haunt|spirit|christmas carol|scrooge)/, "ghost"],
    [/\b(detective|holmes|mystery|murder|crime|clue)/, "pipe"],
    [/\b(rabbit|hare|wonderland|alice)/, "rabbit"],
    [/\b(lion|king|kingdom|throne|crown)/, "lion"],
    [/\b(tiger|jungle|forest|wild)/, "tiger"],
    [/\b(rose|love|garden|flower|heart)/, "rose"],
    [/\b(road|journey|travel|adventure|quest)/, "road"],
    [/\b(tea|cup|cake|kitchen)/, "teacup"],
    [/\b(swan|lake|bird)/, "swan"],
    [/\b(arrow|war|battle|hunt)/, "arrow"],
  ];
  return pick.find(([re]) => re.test(t))?.[1] ?? "lantern";
}

/** Look inside the file: is it really the kind of book its name says? */
async function sniff(file: File, ext: string) {
  const head = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  const ascii = String.fromCharCode(...head);
  if (ext === "pdf" && !ascii.startsWith("%PDF")) throw new Error("This file is named .pdf but is not a PDF. Choose a real PDF book.");
  if (ext === "epub") {
    if (!(head[0] === 0x50 && head[1] === 0x4b)) throw new Error("This file is named .epub but is not an e-book. Choose a real EPUB book.");
  }
  if (ext === "txt") {
    // A text book has no zero bytes; images, music and programs do.
    const sample = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
    if (sample.some((b) => b === 0)) throw new Error("This is not a text book. Choose an EPUB, a PDF or a TXT book.");
  }
}

const clean = (t: string) =>
  t
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/­/g, "")
    .trim();

/** A heading line in plain text: "CHAPTER I", "Chapter 12. The Storm", "BOOK TWO", "# Title". */
const HEADING = /^(?:#{1,3}\s+.+|(?:chapter|book|part|stave|act|letter)\s+(?:[0-9]+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|[a-z]+teen|twenty[a-z-]*|thirty[a-z-]*)\b.{0,80})$/i;

function paragraphsFromText(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => clean(p.replace(/\n/g, " ")))
    .filter((p) => p.length > 1);
}

/** Split long runs of paragraphs into readable chapters when a book has none. */
function chunk(paras: string[], title = "Part"): BookChapter[] {
  const out: BookChapter[] = [];
  let cur: string[] = [];
  let words = 0;
  for (const p of paras) {
    cur.push(p);
    words += p.split(/\s+/).length;
    if (words > 2500) {
      out.push({ title: `${title} ${out.length + 1}`, paragraphs: cur });
      cur = [];
      words = 0;
    }
  }
  if (cur.length) out.push({ title: out.length ? `${title} ${out.length + 1}` : "The book", paragraphs: cur });
  return out;
}

function fromPlainText(raw: string, fallbackTitle: string) {
  let text = raw.replace(/\r\n?/g, "\n");
  const meta = (k: string) => text.match(new RegExp(`^${k}:\\s*(.+)$`, "mi"))?.[1]?.trim();
  const title = meta("Title") ?? fallbackTitle;
  const author = meta("Author") ?? "Unknown author";
  // Project Gutenberg wrappers
  const s = text.search(/\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG[^*]*\*\*\*/i);
  if (s >= 0) text = text.slice(text.indexOf("\n", s) + 1);
  const e = text.search(/\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG/i);
  if (e >= 0) text = text.slice(0, e);
  const lines = text.split("\n");
  const chapters: BookChapter[] = [];
  let curTitle = "";
  let buf: string[] = [];
  const flush = () => {
    const paras = paragraphsFromText(buf.join("\n"));
    if (paras.length) chapters.push({ title: curTitle || (chapters.length ? `Part ${chapters.length + 1}` : "Opening"), paragraphs: paras });
    buf = [];
  };
  for (const line of lines) {
    const t = line.trim();
    if (t && t.length < 90 && HEADING.test(t)) {
      flush();
      curTitle = clean(t.replace(/^#+\s*/, ""));
    } else buf.push(line);
  }
  flush();
  // A short opening before the first heading is front matter: the title and the author live there.
  let bookTitle = title;
  let bookAuthor = author;
  const front = chapters[0]?.title === "Opening" && chapters.length > 1 && chapters[0].paragraphs.join(" ").split(/\s+/).length < 60 ? chapters.shift()! : null;
  if (front) {
    const first = front.paragraphs[0];
    if (!meta("Title") && first && first.split(/\s+/).length <= 10 && !/[.!?]$/.test(first)) bookTitle = first;
    const by = front.paragraphs.map((p) => /^by\s+(.{2,80})$/i.exec(p)?.[1]).find(Boolean);
    if (!meta("Author") && by) bookAuthor = by;
  }
  const words = (c: BookChapter) => c.paragraphs.join(" ").split(/\s+/).length;
  const total = chapters.reduce((n, c) => n + words(c), 0);
  // Real chapters are kept even when short; a book without headings is split into readable parts.
  return { title: bookTitle, author: bookAuthor, chapters: chapters.length >= 2 && total / chapters.length > 15 ? chapters : chunk(chapters.flatMap((c) => c.paragraphs)) };
}

/** Headings and paragraphs from an HTML or XHTML document. */
function blocksFromDoc(doc: Document): { heading?: string; paras: string[] } {
  doc.querySelectorAll("script, style, nav, header, footer").forEach((n) => n.remove());
  const heading = doc.querySelector("h1, h2, h3")?.textContent?.trim();
  const blocks = Array.from(doc.querySelectorAll("p, blockquote, li, h1, h2, h3, h4"));
  let paras = blocks.filter((b) => !/^H[1-3]$/.test(b.tagName) || b.textContent?.trim() !== heading).map((b) => clean(b.textContent ?? "")).filter((t) => t.length > 1);
  if (!paras.length) paras = paragraphsFromText(doc.body?.innerText ?? doc.body?.textContent ?? "");
  return { heading: heading ? clean(heading) : undefined, paras };
}


async function fromEpub(buf: ArrayBuffer, fallbackTitle: string) {
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(buf);
  const container = await zip.file("META-INF/container.xml")?.async("text");
  if (!container) throw new Error("This EPUB has no table of contents file.");
  const xml = (s: string) => new DOMParser().parseFromString(s, "application/xml");
  const opfPath = xml(container).querySelector("rootfile")?.getAttribute("full-path");
  if (!opfPath) throw new Error("This EPUB has no package file.");
  const opfText = await zip.file(opfPath)?.async("text");
  if (!opfText) throw new Error("This EPUB's package file is missing.");
  const opf = xml(opfText);
  const base = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/") + 1) : "";
  const tag = (name: string) => opf.getElementsByTagNameNS("*", name)[0]?.textContent?.trim();
  const title = tag("title") || fallbackTitle;
  const author = tag("creator") || "Unknown author";
  const manifest = new Map<string, string>();
  Array.from(opf.getElementsByTagNameNS("*", "item")).forEach((it) => manifest.set(it.getAttribute("id") ?? "", it.getAttribute("href") ?? ""));
  const spine = Array.from(opf.getElementsByTagNameNS("*", "itemref")).map((r) => manifest.get(r.getAttribute("idref") ?? "") ?? "");
  const chapters: BookChapter[] = [];
  for (const href of spine) {
    if (!href) continue;
    const path = decodeURIComponent(base + href.split("#")[0]);
    const html = await zip.file(path)?.async("text");
    if (!html) continue;
    const doc = new DOMParser().parseFromString(html, "text/html");
    const { heading, paras } = blocksFromDoc(doc);
    const words = paras.join(" ").split(/\s+/).length;
    if (words < 60) continue; // covers, title pages, contents
    chapters.push({ title: heading || `Chapter ${chapters.length + 1}`, paragraphs: paras });
  }
  if (!chapters.length) throw new Error("No readable text was found in this EPUB.");
  return { title, author, chapters };
}

async function fromPdf(buf: ArrayBuffer, fallbackTitle: string) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  const info = (await doc.getMetadata().catch(() => null))?.info as { Title?: string; Author?: string } | undefined;
  const lines: string[] = [];
  for (let n = 1; n <= doc.numPages; n += 1) {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    let lastY: number | null = null;
    let line = "";
    for (const item of content.items as { str: string; transform: number[] }[]) {
      const y = item.transform[5];
      if (lastY !== null && Math.abs(y - lastY) > 2) {
        lines.push(line);
        if (Math.abs(y - lastY) > 18) lines.push("");
        line = "";
      }
      line += item.str;
      lastY = y;
    }
    lines.push(line, "");
  }
  const parsed = fromPlainText(lines.join("\n"), info?.Title || fallbackTitle);
  return { ...parsed, title: info?.Title?.trim() || parsed.title, author: info?.Author?.trim() || parsed.author };
}

/** Reads a file into a book for the library. Throws a learner-friendly message if it can't. */
export async function importBook(file: File): Promise<MyBook> {
  if (file.size > MAX_BYTES) throw new Error("That file is over 40 MB. Try a smaller edition or an EPUB.");
  const named = file.name.split(".").pop()?.toLowerCase() ?? "";
  const ext = named === "text" ? "txt" : named;
  if (!["epub", "pdf", "txt"].includes(ext)) throw new Error("Only books can be added: EPUB, PDF or TXT files.");
  await sniff(file, ext);
  const fallbackTitle = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || "My book";
  let parsed: { title: string; author: string; chapters: BookChapter[] };
  if (ext === "epub") parsed = await fromEpub(await file.arrayBuffer(), fallbackTitle);
  else if (ext === "pdf") parsed = await fromPdf(await file.arrayBuffer(), fallbackTitle);
  else parsed = fromPlainText(await file.text(), fallbackTitle);
  const chapters = parsed.chapters.filter((c) => c.paragraphs.length);
  const words = chapters.reduce((n, c) => n + c.paragraphs.join(" ").split(/\s+/).length, 0);
  if (words < 30) throw new Error("This file has almost no text. Scanned PDFs (pictures of pages) can't be read yet.");
  if (words < MIN_WORDS) throw new Error(`This looks like a short document (${words} words), not a book. Books need at least ${MIN_WORDS} words.`);
  let h = 0;
  for (const ch of parsed.title) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const opening = `${parsed.title} ${chapters.slice(0, 2).flatMap((c) => c.paragraphs.slice(0, 12)).join(" ")}`;
  return {
    id: `mine-${Date.now().toString(36)}-${(h % 46656).toString(36)}`,
    title: parsed.title.slice(0, 120),
    author: parsed.author.slice(0, 80),
    year: new Date().getFullYear(),
    level: "Mine",
    blurb: `Your own book: ${words.toLocaleString("en-GB")} words in ${chapters.length} ${chapters.length === 1 ? "part" : "parts"}.`,
    cover: { ...COVERS[h % COVERS.length], motif: motifFor(opening) },
    chapters,
    added: new Date().toISOString(),
    source: ext.toUpperCase(),
    words,
  };
}

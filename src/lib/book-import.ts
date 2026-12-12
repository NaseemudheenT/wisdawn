"use client";

/**
 * Turns a book file into chapters and paragraphs for the Wisdawn reader.
 * EPUB (the usual e-book format), PDF, plain text (including Project Gutenberg
 * files), HTML and Markdown. Everything happens in the browser; nothing is uploaded.
 */
import type { BookChapter } from "@/data/books";
import type { MyBook } from "./my-books";

export const ACCEPT = ".epub,.pdf,.txt,.text,.md,.markdown,.html,.htm,.xhtml";
export const MAX_BYTES = 40 * 1024 * 1024;

const COVERS: MyBook["cover"][] = [
  { from: "#1f6f4a", to: "#0e3f2b", ink: "#f4d27a", motif: "lantern" },
  { from: "#2a4fb8", to: "#16276b", ink: "#ffe08a", motif: "rose" },
  { from: "#7a1f22", to: "#3a0d10", ink: "#f2dcb0", motif: "lion" },
  { from: "#1d4a7a", to: "#0b1f3a", ink: "#ffe7b0", motif: "pipe" },
  { from: "#b8862a", to: "#6b4410", ink: "#fff4d6", motif: "rabbit" },
  { from: "#3a2f8f", to: "#1a1552", ink: "#ffd98a", motif: "lantern" },
];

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

function fromHtml(raw: string, fallbackTitle: string) {
  const doc = new DOMParser().parseFromString(raw, "text/html");
  const title = clean(doc.querySelector("title")?.textContent ?? "") || fallbackTitle;
  const author = doc.querySelector('meta[name="author"]')?.getAttribute("content") ?? "Unknown author";
  // Split on h1/h2 headings when there are several.
  const heads = Array.from(doc.body.querySelectorAll("h1, h2"));
  if (heads.length >= 2) {
    const chapters: BookChapter[] = [];
    heads.forEach((h, i) => {
      const paras: string[] = [];
      let n = h.nextElementSibling;
      while (n && n !== heads[i + 1]) {
        if (/^(P|BLOCKQUOTE|LI|DIV|H3|H4)$/.test(n.tagName)) {
          const t = clean(n.textContent ?? "");
          if (t) paras.push(t);
        }
        n = n.nextElementSibling;
      }
      if (paras.length) chapters.push({ title: clean(h.textContent ?? `Chapter ${i + 1}`), paragraphs: paras });
    });
    if (chapters.length) return { title, author, chapters };
  }
  return { title, author, chapters: chunk(blocksFromDoc(doc).paras) };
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
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const fallbackTitle = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || "My book";
  let parsed: { title: string; author: string; chapters: BookChapter[] };
  if (ext === "epub") parsed = await fromEpub(await file.arrayBuffer(), fallbackTitle);
  else if (ext === "pdf") parsed = await fromPdf(await file.arrayBuffer(), fallbackTitle);
  else if (ext === "html" || ext === "htm" || ext === "xhtml") parsed = fromHtml(await file.text(), fallbackTitle);
  else if (["txt", "text", "md", "markdown"].includes(ext)) parsed = fromPlainText(await file.text(), fallbackTitle);
  else throw new Error("Wisdawn can open EPUB, PDF, TXT, HTML and Markdown books.");
  const chapters = parsed.chapters.filter((c) => c.paragraphs.length);
  const words = chapters.reduce((n, c) => n + c.paragraphs.join(" ").split(/\s+/).length, 0);
  if (words < 30) throw new Error("This file has almost no text. Scanned PDFs (pictures of pages) can't be read yet.");
  let h = 0;
  for (const ch of parsed.title) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return {
    id: `mine-${Date.now().toString(36)}-${(h % 46656).toString(36)}`,
    title: parsed.title.slice(0, 120),
    author: parsed.author.slice(0, 80),
    year: new Date().getFullYear(),
    level: "Mine",
    blurb: `Your own book: ${words.toLocaleString("en-GB")} words in ${chapters.length} ${chapters.length === 1 ? "part" : "parts"}.`,
    cover: COVERS[h % COVERS.length],
    chapters,
    added: new Date().toISOString(),
    source: ext.toUpperCase(),
    words,
  };
}

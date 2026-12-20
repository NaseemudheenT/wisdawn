"use client";

/**
 * The Study Desk: homework, assignments and projects from any school or university, kept on this device.
 * Each piece of work has a title, a subject, a due date, typed notes and attached files (PDFs, photos, documents).
 * Notes live in localStorage; files live in IndexedDB so large PDFs and photos fit.
 */
import { useSyncExternalStore } from "react";

export type DeskFile = { id: string; name: string; type: string; size: number; added: string };
export type DeskWork = {
  id: string;
  title: string;
  subject: string;
  kind: "homework" | "assignment" | "project" | "slides" | "essay" | "revision";
  due?: string;
  notes: string;
  files: DeskFile[];
  done?: boolean;
  created: string;
};

const KEY = "wisdawn-desk";
const EVENT = "wisdawn:desk";
let cache: string | null = null;

const read = () => {
  if (cache !== null) return cache;
  try {
    cache = localStorage.getItem(KEY) ?? "[]";
  } catch {
    cache = "[]";
  }
  return cache;
};
export function deskList(): DeskWork[] {
  try {
    return JSON.parse(read()) as DeskWork[];
  } catch {
    return [];
  }
}
function write(list: DeskWork[]) {
  cache = JSON.stringify(list);
  try {
    localStorage.setItem(KEY, cache);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
export function useDesk(): DeskWork[] {
  const raw = useSyncExternalStore(
    (fn) => {
      window.addEventListener(EVENT, fn);
      window.addEventListener("storage", fn);
      return () => {
        window.removeEventListener(EVENT, fn);
        window.removeEventListener("storage", fn);
      };
    },
    read,
    () => "[]",
  );
  try {
    return JSON.parse(raw) as DeskWork[];
  } catch {
    return [];
  }
}

const uid = () => crypto.randomUUID();

export function addWork(w: Pick<DeskWork, "title" | "subject" | "kind" | "due">): DeskWork {
  const work: DeskWork = { id: uid(), notes: "", files: [], created: new Date().toISOString(), ...w };
  write([work, ...deskList()]);
  return work;
}
export function updateWork(id: string, patch: Partial<DeskWork>) {
  write(deskList().map((w) => (w.id === id ? { ...w, ...patch } : w)));
}
export async function removeWork(id: string) {
  const w = deskList().find((x) => x.id === id);
  write(deskList().filter((x) => x.id !== id));
  try {
    localStorage.removeItem(`wisdawn-board:desk-${id}`);
  } catch {}
  await Promise.all((w?.files ?? []).map((f) => tx("readwrite", (s) => s.delete(f.id)).catch(() => undefined)));
}

/* Files ------------------------------------------------------------------- */

function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("wisdawn-desk", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("files");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const req = fn(d.transaction("files", mode).objectStore("files"));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function attachFiles(workId: string, files: FileList | File[]) {
  const added: DeskFile[] = [];
  for (const f of Array.from(files)) {
    const id = uid();
    await tx("readwrite", (s) => s.put(f, id));
    added.push({ id, name: f.name, type: f.type || "application/octet-stream", size: f.size, added: new Date().toISOString() });
  }
  const w = deskList().find((x) => x.id === workId);
  if (w) updateWork(workId, { files: [...w.files, ...added] });
  return added;
}
export async function fileBlob(id: string): Promise<Blob | null> {
  try {
    return ((await tx("readonly", (s) => s.get(id))) as Blob | undefined) ?? null;
  } catch {
    return null;
  }
}
export async function detachFile(workId: string, fileId: string) {
  await tx("readwrite", (s) => s.delete(fileId)).catch(() => undefined);
  const w = deskList().find((x) => x.id === workId);
  if (w) updateWork(workId, { files: w.files.filter((f) => f.id !== fileId) });
}

/* Handwriting ---------------------------------------------------------------- */

/**
 * Reads handwriting or printed text from a photo, on this device (Tesseract, self-hosted in /ocr): nothing is
 * uploaded. Returns the text, which the learner checks and edits before it joins their notes.
 */
export async function readHandwriting(image: Blob, onProgress?: (p: number) => void): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr",
    langPath: "/ocr/eng",
    gzip: true,
    logger: (m: { status: string; progress: number }) => {
      if (m.status === "recognizing text") onProgress?.(m.progress);
    },
  });
  try {
    const { data } = await worker.recognize(image);
    return data.text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  } finally {
    await worker.terminate();
  }
}

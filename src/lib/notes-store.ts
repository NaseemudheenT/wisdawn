"use client";

/**
 * Campus notes: the learner's own notes, PDFs, photos of the board, videos and files, kept on this device (in the
 * browser's IndexedDB, which holds large files), grouped by subject and readable inside Wisdawn.
 */
export type Note = { id: string; name: string; type: string; size: number; added: number; subject?: string; text?: string; blob?: Blob };

const DB = "wisdawn-notes";
const STORE = "notes";
const listeners = new Set<() => void>();

function db(): Promise<IDBDatabase> {
  return new Promise((ok, fail) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((ok, fail) => {
    const t = d.transaction(STORE, mode);
    const req = run(t.objectStore(STORE));
    req.onsuccess = () => ok(req.result);
    req.onerror = () => fail(req.error);
  });
}

export const onNotes = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const changed = () => listeners.forEach((f) => f());

export async function listNotes(): Promise<Note[]> {
  const all = await tx<Note[]>("readonly", (s) => s.getAll() as IDBRequest<Note[]>);
  return all.sort((a, b) => b.added - a.added);
}
export async function addNote(n: Omit<Note, "id" | "added">) {
  await tx("readwrite", (s) => s.put({ ...n, id: crypto.randomUUID(), added: Date.now() }));
  changed();
}
export async function updateNote(id: string, patch: Partial<Note>) {
  const cur = await tx<Note | undefined>("readonly", (s) => s.get(id) as IDBRequest<Note | undefined>);
  if (!cur) return;
  await tx("readwrite", (s) => s.put({ ...cur, ...patch, id }));
  changed();
}
export async function removeNote(id: string) {
  await tx("readwrite", (s) => s.delete(id));
  changed();
}

/** The largest single file kept on the device (browsers may refuse more). */
export const MAX_NOTE = 80 * 1024 * 1024;

"use client";

/**
 * Your own books, kept on this device in IndexedDB (books can be many megabytes,
 * far more than localStorage holds). Each book is stored already split into
 * chapters and paragraphs, ready for the reader.
 */
import type { Book } from "@/data/books";

export type MyBook = Book & { added: string; source: string; words: number };

const DB = "wisdawn";
const STORE = "books";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = run(t.objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const listeners = new Set<() => void>();
export const onMyBooksChange = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const changed = () => listeners.forEach((l) => l());

export async function listMyBooks(): Promise<MyBook[]> {
  const all = await tx<MyBook[]>("readonly", (s) => s.getAll() as IDBRequest<MyBook[]>);
  return all.sort((a, b) => b.added.localeCompare(a.added));
}
export const getMyBook = (id: string) => tx<MyBook | undefined>("readonly", (s) => s.get(id) as IDBRequest<MyBook | undefined>);
export async function saveMyBook(b: MyBook) {
  await tx("readwrite", (s) => s.put(b));
  changed();
}
export async function deleteMyBook(id: string) {
  await tx("readwrite", (s) => s.delete(id));
  changed();
}

/**
 * The learner's own music: audio files they add are kept on this device (IndexedDB) and
 * played as a playlist, quietly, one after another. Playing it pauses Wisdawn's calm music.
 */
import { useSyncExternalStore } from "react";
import { appVolume } from "./app-volume";
import { setAmbient } from "@/components/studio/ambient";

export type Track = { id: string; name: string; type: string; size: number; added: string; blob: Blob };
type Meta = Omit<Track, "blob">;

const DB = "wisdawn-music";
const STORE = "tracks";
function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

let list: Meta[] | null = null;
let state = { playing: null as string | null, paused: true, volume: 0.35 };
const subs = new Set<() => void>();
const emit = () => {
  state = { ...state };
  subs.forEach((f) => f());
};
let audio: HTMLAudioElement | null = null;
let url = "";

export async function refreshTracks() {
  const all = (await tx<Track[]>("readonly", (s) => s.getAll())) ?? [];
  list = all.sort((a, b) => a.added.localeCompare(b.added)).map(({ blob: _b, ...m }) => (void _b, m));
  emit();
}
export async function addTracks(files: FileList | File[]) {
  for (const f of Array.from(files)) {
    if (!f.type.startsWith("audio/") || f.size > 60 * 1024 * 1024) continue;
    const t: Track = { id: `t${Date.now()}${Math.random().toString(36).slice(2, 6)}`, name: f.name.replace(/\.[^.]+$/, ""), type: f.type, size: f.size, added: new Date().toISOString(), blob: f };
    await tx("readwrite", (s) => s.put(t));
  }
  await refreshTracks();
}
export async function removeTrack(id: string) {
  if (state.playing === id) stopMusic();
  await tx("readwrite", (s) => s.delete(id));
  await refreshTracks();
}

export async function playTrack(id: string) {
  const t = await tx<Track | undefined>("readonly", (s) => s.get(id));
  if (!t) return;
  if (!audio) {
    audio = new Audio();
    audio.addEventListener("ended", () => void nextTrack());
  }
  if (url) URL.revokeObjectURL(url);
  url = URL.createObjectURL(t.blob);
  audio.src = url;
  audio.volume = state.volume * appVolume();
  setAmbient({ on: false });
  await audio.play().catch(() => {});
  state.playing = id;
  state.paused = false;
  emit();
}
export function toggleMusic() {
  if (!audio || !state.playing) return list?.[0] ? void playTrack(list[0].id) : undefined;
  if (audio.paused) {
    setAmbient({ on: false });
    void audio.play();
    state.paused = false;
  } else {
    audio.pause();
    state.paused = true;
  }
  emit();
}
export async function nextTrack() {
  if (!list?.length) return;
  const i = list.findIndex((t) => t.id === state.playing);
  await playTrack(list[(i + 1) % list.length].id);
}
export function stopMusic() {
  audio?.pause();
  state.playing = null;
  state.paused = true;
  emit();
}
// Follows the app's volume (Wis can turn it down or mute it).
if (typeof window !== "undefined")
  window.addEventListener("wisdawn:volume", () => {
    if (audio) audio.volume = state.volume * appVolume();
  });
export function setMusicVolume(v: number) {
  state.volume = v;
  if (audio) audio.volume = v * appVolume();
  emit();
}

export function useMyMusic() {
  const snap = useSyncExternalStore(
    (f) => {
      subs.add(f);
      if (list === null) void refreshTracks().catch(() => {});
      return () => subs.delete(f);
    },
    () => state,
    () => state,
  );
  return { ...snap, tracks: list };
}

"use client";

import { useSyncExternalStore } from "react";
import { viaWisdawn } from "@/utils/supabase/client";
import { cloud } from "./cloud";
import type { Reel } from "@/data/reels";

// ---------------------------------------------------------------- on this device: likes, saves, AI reels

type Local = { liked: string[]; saved: string[]; ai: Reel[] };
const KEY = "wisdawn-reels";
const EMPTY: Local = { liked: [], saved: [], ai: [] };
let snap: Local | null = null;
const subs = new Set<() => void>();

function load(): Local {
  if (snap) return snap;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Local> | null;
    snap = { liked: raw?.liked ?? [], saved: raw?.saved ?? [], ai: raw?.ai ?? [] };
  } catch {
    snap = { ...EMPTY };
  }
  return snap;
}
function save(next: Local) {
  snap = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  subs.forEach((f) => f());
}
export function useReelsLocal() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    load,
    () => EMPTY,
  );
}
const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
export const toggleLike = (id: string) => save({ ...load(), liked: flip(load().liked, id) });
export const toggleSave = (id: string) => save({ ...load(), saved: flip(load().saved, id) });
export const addAiReel = (r: Reel) => save({ ...load(), ai: [r, ...load().ai.filter((x) => x.id !== r.id)].slice(0, 30) });
export const removeAiReel = (id: string) => save({ ...load(), ai: load().ai.filter((x) => x.id !== id) });

// ---------------------------------------------------------------- the community (Wisdawn cloud)

export type CloudReel = {
  id: string;
  owner: string;
  class_id: string | null;
  class_only: boolean;
  title: string;
  subject: string | null;
  description: string | null;
  path: string;
  seconds: number | null;
  status: "pending" | "approved" | "rejected" | "hidden";
  reports: number;
  created_at: string;
};

export function reelError(e: unknown): string {
  const m = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
  if (/relation .* does not exist|function .* does not exist|schema cache|Bucket not found/i.test(m)) return "Community reels are not switched on yet: the owner needs to run the latest RUN_ME.sql in Supabase.";
  if (/row-level security|violates/i.test(m)) return "You can't do that with this reel.";
  if (/duplicate key/i.test(m)) return "You already reported this reel. Thank you.";
  if (/payload too large|exceeded the maximum/i.test(m)) return "That video is too big. Reels can be up to 50 MB.";
  if (/fetch|network/i.test(m)) return "Wisdawn could not reach the cloud. Check your connection.";
  return m;
}

/** Give up on a cloud call that hangs (a blocked or very slow network), so the screen can say so. */
function timed<T>(p: PromiseLike<T>, ms = 12000): Promise<T> {
  return Promise.race([Promise.resolve(p), new Promise<never>((_, no) => setTimeout(() => no(new Error("network timeout")), ms))]);
}

function db() {
  const c = cloud();
  if (!c) throw new Error("The Wisdawn cloud is not set up.");
  return c;
}

export async function communityReels() {
  const { data, error } = await timed(db().from("reels").select("*").eq("status", "approved").order("created_at", { ascending: false }).limit(40));
  if (error) throw error;
  return (data ?? []) as CloudReel[];
}
export async function myCloudReels(uid: string) {
  const { data, error } = await timed(db().from("reels").select("*").eq("owner", uid).order("created_at", { ascending: false }));
  if (error) throw error;
  return (data ?? []) as CloudReel[];
}
/** Reels waiting for you to review: pending reels in classes you teach (or everything, for the owner). */
export async function reviewQueue(uid: string) {
  const { data, error } = await timed(db().from("reels").select("*").in("status", ["pending", "hidden"]).neq("owner", uid).order("created_at"));
  if (error) throw error;
  return (data ?? []) as CloudReel[];
}
const urls = new Map<string, { url: string; until: number }>();
export async function reelVideoUrl(path: string) {
  const hit = urls.get(path);
  if (hit && hit.until > performance.now()) return hit.url;
  const { data, error } = await db().storage.from("reels").createSignedUrl(path, 3600);
  if (error) throw error;
  const url = viaWisdawn(data.signedUrl);
  urls.set(path, { url, until: performance.now() + 50 * 60 * 1000 });
  return url;
}
export async function postReel(uid: string, file: Blob, meta: { title: string; subject: string; description: string; classId: string; classOnly: boolean; seconds: number }) {
  const ext = file.type.includes("mp4") ? "mp4" : file.type.includes("quicktime") ? "mov" : "webm";
  const path = `${uid}/${crypto.randomUUID()}.${ext}`;
  const c = db();
  const up = await c.storage.from("reels").upload(path, file, { contentType: file.type || `video/${ext}`, upsert: false });
  if (up.error) throw up.error;
  const { error } = await c.from("reels").insert({
    path,
    title: meta.title,
    subject: meta.subject || null,
    description: meta.description || null,
    class_id: meta.classId || null,
    class_only: meta.classOnly,
    seconds: Math.max(1, Math.min(180, Math.round(meta.seconds || 1))),
  });
  if (error) {
    await c.storage.from("reels").remove([path]);
    throw error;
  }
}
export async function reportReel(id: string, reason: string) {
  const { error } = await db().from("reel_reports").insert({ reel_id: id, reason });
  if (error) throw error;
}
export async function reviewReel(id: string, status: "approved" | "rejected" | "hidden") {
  const { error } = await db().rpc("review_reel", { p_id: id, p_status: status });
  if (error) throw error;
}
export async function deleteReel(r: CloudReel) {
  const c = db();
  const { error } = await c.from("reels").delete().eq("id", r.id);
  if (error) throw error;
  await c.storage.from("reels").remove([r.path]);
}

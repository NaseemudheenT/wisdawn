"use client";

import { useSyncExternalStore } from "react";
import type { ChatMessage } from "./chat";

/**
 * The chat list's last-message previews and unread counts, like WhatsApp. Messages are end-to-end encrypted, so
 * previews are made on this device from messages it has already opened, and stay on this device: these keys are
 * never copied to the cloud (see NOT_SYNCED in cloud.ts).
 */
export const RECENT_KEY = "wisdawn-chat-recent";
export const UNREAD_KEY = "wisdawn-chat-unread";

export type Recent = { text: string; at: string; mine: boolean };

function read<T>(key: string): Record<string, T> {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") as Record<string, T>;
  } catch {
    return {};
  }
}
function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {}
}

export const readRecent = () => read<Recent>(RECENT_KEY);
export const readUnread = () => read<number>(UNREAD_KEY);
export const saveUnread = (u: Record<string, number>) => {
  write(UNREAD_KEY, u);
  unreadListeners.forEach((l) => l());
};

/** A one-line preview of a message. */
export function previewOf(m: ChatMessage): string {
  if (m.locked) return "Encrypted message";
  if (m.kind === "call") return m.call?.video ? "Video call" : "Voice call";
  if (m.kind === "meeting") return "WisMeeting invite";
  if (m.kind === "file") return m.file?.type.startsWith("image/") ? "Photo" : m.file?.type.startsWith("video/") ? "Video" : m.file?.type.startsWith("audio/") ? "Voice message" : `File: ${m.file?.name ?? "attachment"}`;
  return m.text.replace(/\s+/g, " ").trim().slice(0, 80);
}

/** Remembers the newest message of a room (older messages never replace a newer preview). */
export function noteMessage(m: ChatMessage, me: string): Record<string, Recent> {
  const all = readRecent();
  // A reaction isn't a new message: it never becomes the preview or counts as unread.
  if (m.react) return all;
  const prev = all[m.room];
  if (!prev || Date.parse(prev.at) <= Date.parse(m.created_at)) {
    all[m.room] = { text: previewOf(m), at: m.created_at, mine: m.sender === me };
    write(RECENT_KEY, all);
  }
  return all;
}

/** "now", "14:05", "Yesterday", "Mon" or "12 Dec", like a phone's chat list. */
export function when(at: string, now: number): string {
  const t = Date.parse(at);
  if (!now || Number.isNaN(t)) return "";
  const d = new Date(t);
  const today = new Date(now);
  if (now - t < 60_000) return "now";
  if (d.toDateString() === today.toDateString()) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const y = new Date(now - 86_400_000);
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  if (now - t < 6 * 86_400_000) return d.toLocaleDateString([], { weekday: "short" });
  return d.toLocaleDateString([], { day: "numeric", month: "short" });
}

/** Whether a chat list is on screen (it keeps its own counts); otherwise the background watcher keeps them. */
let lists = 0;
export const chatListMounted = (on: boolean) => void (lists += on ? 1 : -1);
export const chatListOpen = () => lists > 0;

/** Called by the background watcher for messages that arrive while no chat list is open. */
export function noteInBackground(m: ChatMessage, me: string) {
  if (chatListOpen() || m.react) return;
  noteMessage(m, me);
  if (m.sender === me) return;
  const u = readUnread();
  u[m.room] = (u[m.room] ?? 0) + 1;
  saveUnread(u);
}

/** Total unread messages, for the badge on WisTalk in the menu. Updates when counts change in any tab. */
const unreadListeners = new Set<() => void>();
function totalUnread() {
  try {
    const u = JSON.parse(localStorage.getItem(UNREAD_KEY) ?? "{}") as Record<string, number>;
    return Object.values(u).reduce((a, b) => a + (b > 0 ? b : 0), 0);
  } catch {
    return 0;
  }
}
export function useUnreadTotal() {
  return useSyncExternalStore(
    (fn) => {
      unreadListeners.add(fn);
      window.addEventListener("storage", fn);
      return () => {
        unreadListeners.delete(fn);
        window.removeEventListener("storage", fn);
      };
    },
    totalUnread,
    () => 0,
  );
}

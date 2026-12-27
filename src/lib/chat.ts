"use client";

/**
 * Campus chats: private messages between friends and groups of friends, end-to-end encrypted on the device.
 *
 * - Each account has an ECDH P-256 key pair. The private key stays on the device (in this browser's storage,
 *   and inside the password-locked progress backup when the learner saves one); only the public key is sent.
 * - A friend chat is locked with an AES-GCM key both devices work out from their own private key and the
 *   friend's public key. A group has its own random key, stored once per member, locked to that member.
 * - The Wisdawn cloud stores only ciphertext and checks who may read and write each room (see
 *   supabase/migrations/20261220000000_campus_chat.sql). Calls are WebRTC, which encrypts media between devices.
 */
import { cloud } from "./cloud";
import { localStore } from "./local-store";
import { notifyRoom } from "./push";

type KeyFile = { uid: string; pub: JsonWebKey; priv: JsonWebKey };
const KEYS = localStore<KeyFile | null>("wisdawn-chat-key", null);

const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b))));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const ECDH = { name: "ECDH", namedCurve: "P-256" } as const;

export type ChatFile = { path: string; name: string; type: string; size: number; iv: string; folder?: string };
/** A reply quotes the start of the message it answers; a reaction is a small sealed message pointing at another one. */
export type ChatReply = { id: string; by: string; text: string };
export const REACTIONS = ["heart", "thumbs", "laugh", "wow", "clap", "sad"] as const;
export type Reaction = (typeof REACTIONS)[number];
export type ChatMessage = { id: string; room: string; sender: string; kind: "text" | "call" | "meeting" | "file"; created_at: string; text: string; call?: { room: string; video: boolean }; file?: ChatFile; locked?: boolean; re?: ChatReply; react?: { to: string; r: Reaction | null } };
export type ChatGroup = { id: string; name: string; created_by: string };

export const dmRoom = (a: string, b: string) => `dm:${[a, b].sort().join(":")}`;
export const groupRoom = (id: string) => `g:${id}`;

function need() {
  const c = cloud();
  if (!c) throw new Error("Chats need the Wisdawn cloud, which isn't connected on this site yet.");
  return c;
}
async function me() {
  const { data } = await need().auth.getUser();
  if (!data.user) throw new Error("Sign in to your Wisdawn account first (Settings, Wisdawn account).");
  return data.user.id;
}

/** "ready": this device can read and send. "other-device": the account's chat key lives on another device. */
export type KeyStatus = "ready" | "other-device" | "no-cloud" | "signed-out" | "not-set-up" | "no-access";

/** Makes sure this device has the account's chat key, publishing a new one the first time. */
export async function ensureChatKey(replace = false): Promise<KeyStatus> {
  const c = cloud();
  if (!c) return "no-cloud";
  const { data } = await c.auth.getUser();
  if (!data.user) return "signed-out";
  const uid = data.user.id;
  const local = KEYS.get();
  const { data: row, error } = await c.from("chat_keys").select("public_key").eq("user_id", uid).maybeSingle();
  // "permission denied": the tables exist but the app isn't allowed to use them yet (supabase/FIX_ACCESS.sql).
  if (error) return /permission denied/i.test(error.message) ? "no-access" : /chat_keys/.test(error.message) ? "not-set-up" : "no-cloud";
  const server = row?.public_key as JsonWebKey | undefined;
  if (local?.uid === uid && server && server.x === local.pub.x && server.y === local.pub.y) return "ready";
  if (local?.uid === uid && !server) {
    await c.from("chat_keys").upsert({ user_id: uid, public_key: local.pub, updated_at: new Date().toISOString() });
    return "ready";
  }
  if (server && !replace) return "other-device";
  const pair = (await crypto.subtle.generateKey(ECDH, true, ["deriveKey", "deriveBits"])) as CryptoKeyPair;
  const pub = await crypto.subtle.exportKey("jwk", pair.publicKey);
  const priv = await crypto.subtle.exportKey("jwk", pair.privateKey);
  const { error: e2 } = await c.from("chat_keys").upsert({ user_id: uid, public_key: pub, updated_at: new Date().toISOString() });
  if (e2) throw new Error(e2.message);
  KEYS.set({ uid, pub, priv });
  derived.clear();
  return "ready";
}

let privKey: { uid: string; key: CryptoKey } | null = null;
async function myPrivate(uid: string) {
  if (privKey?.uid === uid) return privKey.key;
  const k = KEYS.get();
  if (!k || k.uid !== uid) throw new Error("This device doesn't hold your chat key yet.");
  privKey = { uid, key: await crypto.subtle.importKey("jwk", k.priv, ECDH, false, ["deriveKey", "deriveBits"]) };
  return privKey.key;
}
const pubCache = new Map<string, CryptoKey>();
async function theirPublic(id: string) {
  const hit = pubCache.get(id);
  if (hit) return hit;
  const { data } = await need().from("chat_keys").select("public_key").eq("user_id", id).maybeSingle();
  if (!data?.public_key) throw new Error("Your friend's chat lock isn't ready yet. Wisdawn makes it the next time they open the app while signed in; then your message can go.");
  const k = await crypto.subtle.importKey("jwk", data.public_key as JsonWebKey, ECDH, false, []);
  pubCache.set(id, k);
  return k;
}
const derived = new Map<string, CryptoKey>();
async function pairKey(uid: string, other: string) {
  const tag = `${uid}|${other}`;
  const hit = derived.get(tag);
  if (hit) return hit;
  const k = await crypto.subtle.deriveKey({ name: "ECDH", public: await theirPublic(other) }, await myPrivate(uid), { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  derived.set(tag, k);
  return k;
}
const groupKeys = new Map<string, CryptoKey>();
async function groupKey(uid: string, gid: string) {
  const hit = groupKeys.get(gid);
  if (hit) return hit;
  const { data, error } = await need().from("chat_members").select("wrapped_key, iv, wrapped_by").eq("group_id", gid).eq("user_id", uid).maybeSingle();
  if (error || !data) throw new Error("You're not in this group.");
  const unlock = await pairKey(uid, data.wrapped_by as string);
  const raw = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(data.iv as string) }, unlock, unb64(data.wrapped_key as string));
  const k = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
  groupKeys.set(gid, k);
  return k;
}
async function roomKey(uid: string, room: string) {
  if (room.startsWith("dm:")) {
    const [, a, b] = room.split(":");
    return pairKey(uid, a === uid ? b : a);
  }
  return groupKey(uid, room.slice(2));
}

async function seal(key: CryptoKey, payload: unknown) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(payload)));
  return { iv: b64(iv), body: b64(ct) };
}

type Row = { id: string; room: string; sender: string; kind: ChatMessage["kind"]; iv: string; body: string; created_at: string };
async function open(uid: string, r: Row): Promise<ChatMessage> {
  try {
    const key = await roomKey(uid, r.room);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(r.iv) }, key, unb64(r.body));
    const p = JSON.parse(new TextDecoder().decode(pt)) as { t?: string; call?: { room: string; video: boolean }; file?: ChatFile; re?: ChatReply; react?: { to: string; r: Reaction | null } };
    const re = p.re && typeof p.re.id === "string" ? { id: p.re.id, by: String(p.re.by ?? ""), text: String(p.re.text ?? "").slice(0, 160) } : undefined;
    const react = p.react && typeof p.react.to === "string" ? { to: p.react.to, r: (REACTIONS as readonly string[]).includes(String(p.react.r)) ? (p.react.r as Reaction) : null } : undefined;
    return { id: r.id, room: r.room, sender: r.sender, kind: r.kind, created_at: r.created_at, text: (p.t ?? "").slice(0, 4000), call: p.call, file: p.file, re, react };
  } catch {
    return { id: r.id, room: r.room, sender: r.sender, kind: r.kind, created_at: r.created_at, text: "Locked message: it was sent to another device's key.", locked: true };
  }
}

export async function loadRoom(room: string, limit = 60): Promise<ChatMessage[]> {
  const uid = await me();
  const { data, error } = await need().from("chat_messages").select("id, room, sender, kind, iv, body, created_at").eq("room", room).order("created_at", { ascending: false }).limit(limit);
  if (error) throw new Error(error.message);
  const rows = ((data ?? []) as Row[]).reverse();
  return Promise.all(rows.map((r) => open(uid, r)));
}

export async function send(room: string, text: string, kind: ChatMessage["kind"] = "text", call?: { room: string; video: boolean }, re?: ChatReply) {
  const t = text.trim().slice(0, 4000);
  if (!t && !call) return;
  const uid = await me();
  const sealed = await seal(await roomKey(uid, room), { t, call, ...(re ? { re: { id: re.id, by: re.by, text: re.text.slice(0, 160) } } : {}) });
  const { error } = await need().from("chat_messages").insert({ room, sender: uid, kind, ...sealed });
  if (error) throw new Error(/row-level|policy/i.test(error.message) ? "You can only message accepted friends (and young learners only other young learners)." : error.message);
  void notifyRoom(room, kind === "call" || kind === "meeting" ? "call" : "message");
}

/** Reacts to a message (or takes the reaction back with null): end-to-end locked like every message, no ping. */
export async function react(room: string, to: string, r: Reaction | null) {
  const uid = await me();
  const sealed = await seal(await roomKey(uid, room), { t: "", react: { to, r } });
  const { error } = await need().from("chat_messages").insert({ room, sender: uid, kind: "text", ...sealed });
  if (error) throw new Error(/row-level|policy/i.test(error.message) ? "You can only react in chats with accepted friends." : error.message);
}

/** Invites friends into a WisMeeting: an end-to-end locked invite in each private chat, which rings their device. */
export async function inviteToMeeting(friendIds: string[], meetingRoom: string, title: string) {
  const uid = await me();
  const sent: string[] = [];
  for (const id of friendIds) {
    await send(dmRoom(uid, id), title || "WisMeeting", "meeting", { room: meetingRoom, video: true });
    sent.push(id);
  }
  return sent;
}

/** The largest file Campus sends (after encryption it is a little bigger). */
export const MAX_FILE = 24 * 1024 * 1024;
const BUCKET = "campus-files";
const folderOf = (room: string) => room.replace(/:/g, "_");

/** Sends a photo, video or any file: encrypted here with the room's key, then uploaded; only the room can open it. */
export async function sendFile(room: string, file: File, folder?: string) {
  if (file.size > MAX_FILE) throw new Error(`${file.name} is larger than 24 MB.`);
  const uid = await me();
  const key = await roomKey(uid, room);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, await file.arrayBuffer());
  const path = `${folderOf(room)}/${crypto.randomUUID()}`;
  const { error } = await need().storage.from(BUCKET).upload(path, new Blob([ct], { type: "application/octet-stream" }), { contentType: "application/octet-stream", upsert: false });
  if (error) throw new Error(/bucket|not found/i.test(error.message) ? "File sharing is being switched on. Try again soon." : error.message);
  const meta: ChatFile = { path, name: file.name.slice(0, 160), type: file.type || "application/octet-stream", size: file.size, iv: b64(iv), folder: folder?.slice(0, 160) };
  const sealed = await seal(key, { t: "", file: meta });
  const { error: e2 } = await need().from("chat_messages").insert({ room, sender: uid, kind: "file", ...sealed });
  if (e2) throw new Error(e2.message);
  void notifyRoom(room, "message");
}

const fileCache = new Map<string, string>();
/** Downloads and decrypts a file from a chat; returns a local address for showing or saving it. */
export async function openFile(room: string, f: ChatFile): Promise<string> {
  const hit = fileCache.get(f.path);
  if (hit) return hit;
  const uid = await me();
  const { data, error } = await need().storage.from(BUCKET).download(f.path);
  if (error || !data) throw new Error("The file couldn't be downloaded.");
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(f.iv) }, await roomKey(uid, room), await data.arrayBuffer());
  const url = URL.createObjectURL(new Blob([pt], { type: f.type }));
  fileCache.set(f.path, url);
  return url;
}

export type ReportReason = "adult" | "violence" | "bullying" | "spam" | "other";
/** Reports a message that breaks the Campus rules. The text you saw goes with it only if you choose. */
export async function reportMessage(m: ChatMessage, reason: ReportReason, includeText: boolean) {
  const { error } = await need().from("chat_reports").insert({ message_id: m.id, room: m.room, reason, shown_text: includeText ? (m.file ? `[file] ${m.file.name}` : m.text).slice(0, 4000) : null });
  if (error) throw new Error(error.message);
}

export async function deleteMessage(id: string) {
  const { error } = await need().from("chat_messages").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function myGroups(): Promise<ChatGroup[]> {
  const { data, error } = await need().from("chat_groups").select("id, name, created_by").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as ChatGroup[];
}

/** Makes a group with friends: one random key, locked once for each member (and for you). */
export async function createGroup(name: string, memberIds: string[]) {
  const uid = await me();
  const c = need();
  const { data, error } = await c.from("chat_groups").insert({ name: name.trim().slice(0, 60) || "New group", created_by: uid }).select("id").single();
  if (error || !data) throw new Error(error?.message ?? "The group couldn't be made.");
  const gid = data.id as string;
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const rows = [];
  for (const id of [uid, ...memberIds.filter((x) => x !== uid)]) {
    const lock = await pairKey(uid, id);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    rows.push({ group_id: gid, user_id: id, wrapped_by: uid, iv: b64(iv), wrapped_key: b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, lock, raw)) });
  }
  const { error: e2 } = await c.from("chat_members").insert(rows);
  if (e2) throw new Error(/row-level|policy/i.test(e2.message) ? "Only your accepted friends can join your groups." : e2.message);
  return gid;
}

export async function leaveGroup(gid: string) {
  const uid = await me();
  const { error } = await need().from("chat_members").delete().eq("group_id", gid).eq("user_id", uid);
  if (error) throw new Error(error.message);
}

/** Live: new messages in any of my rooms (the cloud only sends rows I'm allowed to read). */
export function onMessages(cb: (m: ChatMessage) => void): () => void {
  const c = cloud();
  if (!c) return () => {};
  let alive = true;
  const ch = c
    .channel(`campus-${crypto.randomUUID().slice(0, 8)}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (p) => {
      void (async () => {
        try {
          const uid = await me();
          const m = await open(uid, p.new as Row);
          if (alive) cb(m);
        } catch {}
      })();
    })
    .subscribe();
  return () => {
    alive = false;
    void c.removeChannel(ch);
  };
}

/**
 * Reactions travel as messages of their own. This gathers each person's latest reaction onto the message it points
 * at (a null reaction takes it back) and leaves out the reaction rows and empty texts from what is shown.
 */
export function gatherReactions(msgs: ChatMessage[]): { shown: ChatMessage[]; reactions: Map<string, Map<string, Reaction>> } {
  const reactions = new Map<string, Map<string, Reaction>>();
  const shown: ChatMessage[] = [];
  for (const m of msgs) {
    if (m.react) {
      const by = reactions.get(m.react.to) ?? new Map<string, Reaction>();
      if (m.react.r) by.set(m.sender, m.react.r);
      else by.delete(m.sender);
      reactions.set(m.react.to, by);
    } else if (!(m.kind === "text" && !m.text && !m.locked)) shown.push(m);
  }
  return { shown, reactions };
}

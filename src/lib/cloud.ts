"use client";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/client";
import { supabaseConfigured } from "@/lib/supabase-config";
import { useSyncExternalStore } from "react";
import { seal, unseal, type Sealed } from "@/lib/backup";

/**
 * The Wisdawn cloud account (Supabase).
 * - Accounts are opened with Face ID or a passkey only: no email, no password, the same account on every device.
 * - Your Wisdawn ID is claimed for you alone.
 * - Progress is kept in your account automatically (the vaults table; the database lets only you read your row)
 *   and comes back on any device you sign in on. Older saves locked with a sync password can still be opened.
 * The project's address and publishable key are in supabase-config.ts. The session is kept in cookies
 * (@supabase/ssr), so it never goes into backups or the vault, and the server can read it.
 */
export const cloudConfigured = supabaseConfigured;

let client: SupabaseClient | null = null;
let user: User | null = null;
let ready = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function cloud() {
  if (!cloudConfigured) return null;
  if (!client) {
    client = createClient();
    client.auth.onAuthStateChange((_e, s) => {
      user = s?.user ?? null;
      ready = true;
      emit();
    });
    void client.auth.getSession().then(({ data }) => {
      user = data.session?.user ?? null;
      ready = true;
      emit();
    });
  }
  return client;
}

type CloudState = {
  configured: boolean;
  ready: boolean;
  email: string | null;
  id: string | null;
};
let snap: CloudState = {
  configured: cloudConfigured,
  ready: false,
  email: null,
  id: null,
};
const SERVER: CloudState = {
  configured: cloudConfigured,
  ready: false,
  email: null,
  id: null,
};
function read(): CloudState {
  const email = user?.email ?? null;
  const id = user?.id ?? null;
  if (snap.ready !== ready || snap.email !== email || snap.id !== id)
    snap = { configured: cloudConfigured, ready, email, id };
  return snap;
}

export function useCloud() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      cloud();
      return () => listeners.delete(l);
    },
    read,
    () => SERVER,
  );
}

const need = () => {
  const c = cloud();
  if (!c) throw new Error("The Wisdawn cloud is not connected yet.");
  return c;
};

/**
 * Asks Wisdawn's own server to do something for the signed-in account (it uses the service key, so nothing depends
 * on the browser's direct table access). Returns null when the server can't help (no server key), so the caller can
 * fall back to the database's own rules.
 */
async function server<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T | null> {
  const token = (await need().auth.getSession()).data.session?.access_token;
  if (!token) throw new Error("Sign in to your Wisdawn account first.");
  const r = await fetch(path, { method: init.method ?? "GET", headers: { authorization: `Bearer ${token}`, ...(init.body ? { "content-type": "application/json" } : {}) }, body: init.body ? JSON.stringify(init.body) : undefined }).catch(() => {
    throw new Error("No connection. Check the internet and try again.");
  });
  if (r.status === 503) return null;
  const j = (await r.json().catch(() => ({}))) as T & { ok?: boolean; error?: string };
  if (!r.ok || j.ok === false) throw new Error(j.error ?? "That didn't go through. Try again.");
  return j;
}

/**
 * Deletes the signed-in Wisdawn account and everything stored in it. The server does it when its key is set;
 * otherwise the account deletes its own files and then itself through the database (delete_my_account), which
 * only ever acts on the signed-in account. Afterwards the account is removed from this device as well.
 */
export async function deleteCloudAccount() {
  const c = need();
  const token = (await c.auth.getSession()).data.session?.access_token;
  if (!token) throw new Error("Sign in to your Wisdawn account first.");
  const r = await fetch("/api/account/delete", { method: "POST", headers: { authorization: `Bearer ${token}` } }).catch(() => null);
  const j = (await r?.json().catch(() => ({}))) as { ok?: boolean; error?: string; code?: string } | undefined;
  if (!r?.ok || !j?.ok) {
    if (r?.status !== 503) throw new Error(j?.error || "Your account couldn't be deleted right now. Try again in a moment.");
    // The server key isn't set: delete from the account itself.
    const { data: files } = await c.rpc("my_files");
    const byBucket = new Map<string, string[]>();
    for (const f of (files ?? []) as { bucket_id: string; name: string }[]) byBucket.set(f.bucket_id, [...(byBucket.get(f.bucket_id) ?? []), f.name]);
    for (const [bucket, names] of byBucket) {
      for (let i = 0; i < names.length; i += 100) await c.storage.from(bucket).remove(names.slice(i, i + 100)).catch(() => null);
    }
    const { error } = await c.rpc("delete_my_account");
    if (error) throw new Error(/delete_my_account/.test(error.message) ? "Account deletion needs the latest database update. The owner runs supabase/RUN_ME.sql once in Supabase." : error.message);
  }
  await c.auth.signOut().catch(() => {});
}

/** A payment Stripe confirmed for this account (no card details are ever stored). */
export type Receipt = { id: string; number: string | null; description: string; plan: string | null; amount_cents: number; tax_cents: number; currency: string; paid_at: string; period_end: string | null };

/** This account's receipts, newest first. */
export async function myReceipts(): Promise<Receipt[]> {
  const { data, error } = await need().from("payment_receipts").select("id, number, description, plan, amount_cents, tax_cents, currency, paid_at, period_end").order("paid_at", { ascending: false }).limit(50);
  if (error) throw new Error(/payment_receipts/.test(error.message) ? "Receipts need the latest database update." : error.message);
  return (data ?? []) as Receipt[];
}

export async function signOutCloud() {
  await need().auth.signOut();
}

/**
 * Asks the Wisdawn cloud for this account's Wisdawn ID. The server makes it (first name + two words, no
 * numbers), keeps it unique across every account and never lets it change; the owner gets the owner ID.
 */
/**
 * The founder's first account: when the name given in setup is "Wisdawn", ask the database for the founder ID.
 * The database gives @wisdawn.founder (and the owner role) only while the founder claim is open from the
 * dashboard, once, and only while Wisdawn has no owner; otherwise this returns null and nothing changes.
 */
export async function claimFounder(name: string): Promise<string | null> {
  if (name.trim().toLowerCase() !== "wisdawn") return null;
  const c = need();
  // Read the session itself: right after the account is made, the signed-in user may not be announced yet.
  const { data: s } = await c.auth.getSession();
  if (!s.session) return null;
  const { data, error } = await c.rpc("claim_founder");
  return error ? null : ((data as string | null) ?? null);
}

/** The Wisdawn ID the cloud holds for the signed-in account, or null if it has none yet. Only reads; never makes one. */
export async function myCloudHandle(): Promise<string | null> {
  const c = need();
  const uid = user?.id ?? (await c.auth.getSession()).data.session?.user.id;
  if (!uid) return null;
  const viaServer = await server<{ handle: string | null }>("/api/me/profile").catch(() => null);
  if (viaServer) return viaServer.handle;
  const { data } = await c.from("profiles").select("handle").eq("id", uid).maybeSingle();
  return (data as { handle?: string | null } | null)?.handle ?? null;
}

export async function assignWisdawnId(name: string, wanted?: string): Promise<string> {
  const c = need();
  if (!user && !(await c.auth.getSession()).data.session) throw new Error("Sign in first.");
  // Never make an ID from the placeholder name an account has before setup saves the real one.
  if (!name.trim() || /^learner$/i.test(name.trim())) {
    const have = await myCloudHandle().catch(() => null);
    if (have) return have;
    throw new Error("Finish setting up your name first.");
  }
  // The ID this device already shows is kept when the account moves to the cloud (if nobody else has it).
  let { data, error } = await c.rpc("assign_wisdawn_id", { display: name, wanted: wanted ?? null });
  if (error && /function|schema cache|argument/i.test(error.message)) ({ data, error } = await c.rpc("assign_wisdawn_id", { display: name }));
  if (error)
    throw new Error(
      /function .* does not exist|schema cache/i.test(error.message)
        ? "The Wisdawn database is not set up yet: run supabase/RUN_ME.sql once in Supabase."
        : error.message,
    );
  return String(data);
}

/**
 * Whether the signed-in account is the Wisdawn owner, checked on the server (is_wisdawn_owner) and remembered
 * for this sign-in. Used only to show or hide the owner's menu entry; the console itself checks again.
 */
const ownerCache = new Map<string, boolean>();
const ownerSubs = new Set<() => void>();
export function useIsOwner(): boolean {
  const c = useCloud();
  const id = c.id ?? "";
  return useSyncExternalStore(
    (f) => {
      ownerSubs.add(f);
      if (id && !ownerCache.has(id)) {
        ownerCache.set(id, false);
        void isWisdawnOwner().then((v) => {
          ownerCache.set(id, v);
          ownerSubs.forEach((g) => g());
        });
      }
      return () => ownerSubs.delete(f);
    },
    () => (id ? (ownerCache.get(id) ?? false) : false),
    () => false,
  );
}

/** The signed-in account's current sign-in token, for owner-only server routes (sent as a Bearer header, never stored). */
export async function ownerToken(): Promise<string | null> {
  const c = cloud();
  if (!c) return null;
  return (await c.auth.getSession()).data.session?.access_token ?? null;
}

/**
 * Asks the server again whether the signed-in account is the owner and updates every open owner screen. The owner
 * console calls this every minute and whenever its tab comes back into view, so a removed owner, a signed-out
 * session or a switched account closes the console straight away instead of at the next page load.
 */
export async function recheckOwner(): Promise<boolean> {
  const id = user?.id ?? "";
  const ok = id ? await isWisdawnOwner() : false;
  if (id) ownerCache.set(id, ok);
  ownerSubs.forEach((g) => g());
  return ok;
}

/** Is the signed-in account the owner (the owner ID, on an owner email)? */
export async function isWisdawnOwner(): Promise<boolean> {
  if (!user) return false;
  const { data, error } = await need().rpc("is_wisdawn_owner");
  if (error) return false;
  return Boolean(data);
}

export async function pushVault(password: string) {
  const c = need();
  if (!user) throw new Error("Sign in first.");
  const payload = await seal(password);
  const { error } = await c
    .from("vaults")
    .upsert({
      user_id: user.id,
      payload,
      device: navigator.userAgent.slice(0, 120),
      updated_at: new Date().toISOString(),
    });
  if (error) throw new Error(error.message);
  try {
    localStorage.setItem("wisdawn-cloud-synced", new Date().toISOString());
  } catch {}
}

/* Progress in your account ---------------------------------------------------- */

/** Device-only or private keys never leave the device: the chat key, local account keys, Wis chat history. */
const NOT_SYNCED = new Set(["wisdawn-chat-key", "wisdawn-accounts", "wisdawn-account-current", "wisdawn-cloud-synced", "wisdawn-mic-ok", "wisdawn-phone-ok", "wisdawn-wis-chat", "wisdawn-menu-open", "wisdawn-quality", "wisdawn-intro-seen", "wisdawn-last-signin", "wisdawn-wis-memory", "wisdawn-chat-recent", "wisdawn-chat-unread"]);
/** Kept on this device only: Wisdawn Face's face numbers (never uploaded) and the learner's own "Lock now". */
const DEVICE_ONLY = /^wisdawn-(?:face|locked)-/;
const synced = (k: string) => k.startsWith("wisdawn-") && !NOT_SYNCED.has(k) && !DEVICE_ONLY.test(k);
export type ProgressPayload = { app: "Wisdawn"; kind: "progress"; v: 2; made: string; data: Record<string, string> };

function gatherProgress(): Record<string, string> {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (synced(k)) data[k] = localStorage.getItem(k) ?? "";
  }
  return data;
}
/** The learner's name in a saved learner state, if it has a profile. */
const profileName = (learner: string | null | undefined) => {
  try {
    const n = (JSON.parse(learner ?? "null") as { profile?: { name?: string } } | null)?.profile?.name;
    return typeof n === "string" && n.trim() ? n.trim() : null;
  } catch {
    return null;
  }
};
const xpOf = (learner: string | null | undefined) => {
  try {
    return Number((JSON.parse(learner ?? "null") as { xp?: number } | null)?.xp ?? 0) || 0;
  } catch {
    return 0;
  }
};
let lastPushed = "";

/** Saves this device's progress to the signed-in account (no password). Skips when nothing changed. */
export async function pushProgress(force = false) {
  if (!user) return false;
  const data = gatherProgress();
  const sig = JSON.stringify(data);
  if (!force && sig === lastPushed) return false;
  const payload: ProgressPayload = { app: "Wisdawn", kind: "progress", v: 2, made: new Date().toISOString(), data };
  const { error } = await need().from("vaults").upsert({ user_id: user.id, payload, device: navigator.userAgent.slice(0, 120), updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
  lastPushed = sig;
  try {
    localStorage.setItem("wisdawn-cloud-synced", new Date().toISOString());
  } catch {}
  return true;
}

/**
 * On sign-in: brings the account's progress to this device when the account has more of it than the device
 * (a new device, or a fresh install), otherwise saves this device's progress. Returns "restored" when the page
 * should reload to show it.
 */
export async function reconcileProgress(): Promise<"restored" | "saved" | "same" | "old-save"> {
  if (!user) return "same";
  const { data, error } = await need().from("vaults").select("payload").eq("user_id", user.id).maybeSingle();
  if (error) throw new Error(error.message);
  const remote = data?.payload as ProgressPayload | Sealed | undefined;
  const localXp = xpOf(localStorage.getItem("wisdawn-learner"));
  if (remote && (remote as ProgressPayload).kind === "progress") {
    const r = remote as ProgressPayload;
    const remoteName = profileName(r.data["wisdawn-learner"]);
    const localName = profileName(localStorage.getItem("wisdawn-learner"));
    // The account's saved profile comes to a device that has none, or has less progress for the same person.
    if (remoteName && (!localName || (localName.toLowerCase() === remoteName.toLowerCase() && xpOf(r.data["wisdawn-learner"]) > localXp))) {
      for (const [k, v] of Object.entries(r.data)) if (synced(k)) localStorage.setItem(k, v);
      lastPushed = JSON.stringify(gatherProgress());
      localStorage.setItem("wisdawn-cloud-synced", new Date().toISOString());
      return "restored";
    }
    // Never write over an account's saved profile with a device that has no profile, or someone else's.
    if (remoteName && (!localName || localName.toLowerCase() !== remoteName.toLowerCase())) return "same";
    return (await pushProgress()) ? "saved" : "same";
  }
  // An older save locked with a sync password: keep it until this device has progress of its own to save.
  if (remote && localXp === 0) return "old-save";
  return (await pushProgress(true)) ? "saved" : "same";
}

/**
 * Straight after signing in to the Wisdawn cloud (password, passkey or a sign-in code): brings that account to this
 * device so the person goes straight in. If the account's saved progress has a profile, it opens here as this
 * device's account for that Wisdawn ID (anyone else's account on this device is kept as it was). Returns true when
 * the account has a profile on this device afterwards.
 */
export async function restoreAfterSignIn(): Promise<boolean> {
  const c = need();
  const { data: u } = await c.auth.getUser();
  if (!u.user) return false;
  user = u.user;
  ready = true;
  emit();
  const [v, handle] = await Promise.all([c.from("vaults").select("payload").eq("user_id", u.user.id).maybeSingle(), myCloudHandle().catch(() => null)]);
  const remote = v.data?.payload as ProgressPayload | Sealed | undefined;
  const r = remote && (remote as ProgressPayload).kind === "progress" ? (remote as ProgressPayload) : null;
  const remoteName = profileName(r?.data["wisdawn-learner"]);
  const { adoptCloudAccount } = await import("./accounts");
  if (r && remoteName) {
    adoptCloudAccount(handle, remoteName);
    for (const [k, val] of Object.entries(r.data)) if (synced(k)) localStorage.setItem(k, val);
    lastPushed = JSON.stringify(gatherProgress());
    localStorage.setItem("wisdawn-cloud-synced", new Date().toISOString());
    return true;
  }
  // Nothing saved with a profile yet: this device's account is used if it is the same Wisdawn ID.
  const local = profileName(localStorage.getItem("wisdawn-learner"));
  if (local && handle) adoptCloudAccount(handle, local);
  return Boolean(local);
}

export async function vaultInfo() {
  const c = need();
  if (!user) return null;
  const { data, error } = await c
    .from("vaults")
    .select("updated_at, payload")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? { at: new Date(data.updated_at as string), passwordSave: (data.payload as { kind?: string } | null)?.kind === "encrypted-backup" } : null;
}

export async function pullVault(password: string) {
  const c = need();
  if (!user) throw new Error("Sign in first.");
  const { data, error } = await c
    .from("vaults")
    .select("payload")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data)
    throw new Error(
      "There is nothing in your cloud vault yet. Save from your other device first.",
    );
  return unseal(data.payload as Sealed, password);
}

export type OwnerStats = {
  users: number;
  new_7d: number;
  active_1d: number;
  royal: number;
  with_id?: number;
  friendships?: number;
  latest: {
    handle: string | null;
    display_name: string | null;
    created_at: string;
  }[];
};

/** Live numbers for the owner console; null when the signed-in email is not an owner. */
export async function ownerStats() {
  const { data, error } = await need().rpc("owner_stats");
  if (error) throw new Error(error.message);
  return (data as OwnerStats | null) ?? null;
}

export type OwnerPerson = {
  id?: string;
  suspended?: boolean;
  suspended_until?: string | null;
  is_owner?: boolean;
  handle: string | null;
  wis_number: number | null;
  display_name: string | null;
  age_band: string | null;
  country: string | null;
  level: string | null;
  joined: string;
  last_seen: string | null;
  synced: string | null;
  member: boolean;
  friends: number;
  discoverable: boolean;
};

/** Everyone who uses Wisdawn (owner only; the database checks the owner list and returns nothing to anyone else). */
/** The owner's live list of everyone on Wisdawn: where and when they were last on it, and their device. */
export type WorldPerson = { id: string; handle: string | null; name: string | null; band: string | null; country: string | null; seenCountry: string | null; seenCity: string | null; device: string | null; lastSeen: string | null; joined: string; finished: boolean; anonymous: boolean; owner: boolean; member: boolean; wisNumber: number | null };
export async function ownerWorld(): Promise<WorldPerson[] | null> {
  const r = await server<{ people: WorldPerson[] }>("/api/owner/people");
  return r?.people ?? null;
}
/** Deletes an account for good (owner only; the console asks first). */
export async function ownerDeleteAccount(id: string) {
  const r = await server("/api/owner/people", { method: "DELETE", body: { id } });
  if (!r) throw new Error("Deleting accounts needs the server key on Vercel.");
}
/** Removes unfinished sign-ups older than a week (owner only; the console asks first). */
export async function ownerCleanup(): Promise<number> {
  const r = await server<{ removed: number }>("/api/owner/cleanup", { method: "POST" });
  if (!r) throw new Error("This needs the server key on Vercel.");
  return r.removed;
}
/** Deletes a help-and-feedback message for good (owner only; the console asks first). */
export async function ownerDeleteFeedback(id: number) {
  const r = await server("/api/owner/feedback", { method: "DELETE", body: { id } });
  if (!r) throw new Error("This needs the server key on Vercel.");
}
/** "I'm here": tells Wisdawn's server this account is on Wisdawn now (for the owner's live view). */
export async function sayPresent() {
  await server("/api/presence", { method: "POST" }).catch(() => null);
}

export async function ownerPeople(q = "", lim = 500) {
  const { data, error } = await need().rpc("owner_people", { q, lim });
  if (error) throw new Error(error.message);
  return (data as OwnerPerson[] | null) ?? [];
}

/** Everything about one account for the owner (owner_person; the database refuses anyone else). */
export type OwnerPersonDetail = {
  id: string;
  created_at: string;
  last_sign_in_at: string | null;
  email: string | null;
  phone: string | null;
  is_anonymous: boolean;
  providers: string[];
  profile: { handle: string | null; display_name: string | null; wis_number: number | null; age_band: string | null; country: string | null; level: string | null; discoverable: boolean | null; created_at: string | null; updated_at: string | null } | null;
  look: unknown;
  synced: string | null;
  membership: { plan: string | null; source: string | null; status: string | null; started_at: string | null; ends_at: string | null } | null;
  receipts: { count: number; last: string | null; totals: Record<string, number> };
  messages: { count: number; last: string | null };
  groups: number;
  friends: { id: string; handle: string | null; name: string | null; since: string }[];
  pending_requests: number;
  reports_made: number;
  reports_against: number;
  feedback: number;
  reels: number;
  files: { count: number; bytes: number };
  suspension: { until: string | null; reason: string | null; created_at: string } | null;
  is_owner: boolean;
};
export async function ownerPerson(id: string): Promise<OwnerPersonDetail | null> {
  const { data, error } = await need().rpc("owner_person", { uid: id });
  if (error) throw new Error(/function|schema cache/i.test(error.message) ? "Run supabase/LATEST_UPDATE.sql in the Supabase SQL Editor to switch on full profiles." : error.message);
  const d = (Array.isArray(data) ? data[0] : data) as OwnerPersonDetail | null | undefined;
  return d && typeof d === "object" && "id" in d ? { ...d, providers: d.providers ?? [], friends: d.friends ?? [] } : null;
}

/** One place in this week's real league (league_board): first name and Wisdawn ID only. */
export type LeagueRow = { place: number; handle: string | null; first_name: string | null; look: unknown; country: string | null; xp: number; me: boolean; total: number };
/** Publish this week's XP (just the number) for the signed-in learner. */
export async function leagueSubmit(week: string, xp: number) {
  const { error } = await need().rpc("league_submit", { wk: week, points: Math.max(0, Math.round(xp)) });
  if (error) throw new Error(error.message);
}
/** This week's real league for the signed-in learner's age group. */
export async function leagueBoard(week: string): Promise<LeagueRow[]> {
  const { data, error } = await need().rpc("league_board", { wk: week, lim: 30 });
  if (error) throw new Error(error.message);
  return (data as LeagueRow[] | null) ?? [];
}

/** Help and feedback messages people sent (owner only; the database checks). */
export type OwnerMessage = { id: number; created_at: string; handle: string | null; kind: string; message: string; page: string | null; build: string | null; done: boolean };
export async function ownerFeedback(lim = 200) {
  const { data, error } = await need().rpc("owner_feedback", { lim });
  if (error) throw new Error(error.message);
  return (data as OwnerMessage[] | null) ?? [];
}
export async function ownerFeedbackDone(id: number, done = true) {
  const { error } = await need().rpc("owner_feedback_done", { fid: id, is_done: done });
  if (error) throw new Error(error.message);
}

/* Owner powers (every one is checked by the database: owner only) ------------- */

const rpcOrThrow = async <T>(fn: string, args: Record<string, unknown> = {}) => {
  const { data, error } = await need().rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
};
export const ownerSuspend = (target: string, days: number | null, why: string) => rpcOrThrow<void>("owner_suspend", { target, days, why });
export const ownerRestore = (target: string) => rpcOrThrow<void>("owner_restore", { target });
export type OwnerReport = { id: string; created_at: string; reason: string; shown_text: string | null; room: string; handled: boolean; reporter_handle: string | null; sender_id: string | null; sender_handle: string | null; message_id: string | null };
export const ownerReports = async () => (await rpcOrThrow<OwnerReport[] | null>("owner_reports", { lim: 200 })) ?? [];
export const ownerReportDone = (rid: string, done = true) => rpcOrThrow<void>("owner_report_done", { rid, is_done: done });
export const ownerDeleteMessage = (mid: string) => rpcOrThrow<void>("owner_delete_message", { mid });
export const ownerAnnounce = (title: string, body: string, days: number) => rpcOrThrow<number>("owner_announce", { title, body, days });
export const ownerEndAnnouncements = () => rpcOrThrow<void>("owner_end_announcements");
export type GrowthDay = { day: string; signups: number; active: number; messages: number };
export const ownerGrowth = async (days = 30) => (await rpcOrThrow<GrowthDay[] | null>("owner_growth", { days })) ?? [];

/** The owner's current announcement, for everyone (read-only, no sign-in needed). */
export type Announcement = { id: number; title: string; body: string | null; created_at: string };
export async function currentAnnouncement(): Promise<Announcement | null> {
  const c = cloud();
  if (!c) return null;
  const { data, error } = await c.from("announcements").select("id, title, body, created_at").order("created_at", { ascending: false }).limit(1);
  if (error) return null;
  return (data?.[0] as Announcement | undefined) ?? null;
}

/** Whether my own account is paused by the owner, and why. */
export async function mySuspension(): Promise<{ until: string | null; reason: string | null } | null> {
  const c = cloud();
  if (!c) return null;
  const { data, error } = await c.rpc("my_suspension");
  if (error) return null;
  return ((data as { until: string | null; reason: string | null }[] | null) ?? [])[0] ?? null;
}

/* Friends ------------------------------------------------------------------ */

export type Person = { id: string; handle: string; display_name: string | null; look: unknown; level: string | null; country: string | null; wis_number?: number | null };
export type Friend = Person & { status: "pending" | "accepted"; incoming: boolean };

/** What others can see of you: name, avatar, level and country. Never progress or email. */
export async function publishProfile(p: { name: string; look: unknown; level: string; country?: string; discoverable: boolean; ageBand?: "child" | "teen" | "adult" }) {
  const c = need();
  const { data } = await c.auth.getUser();
  if (!data.user) throw new Error("Sign in to your Wisdawn account first.");
  if (await server("/api/me/profile", { method: "POST", body: { name: p.name, look: p.look, level: p.level, country: p.country, discoverable: p.discoverable, ageBand: p.ageBand } })) return;
  const row: Record<string, unknown> = { display_name: p.name.slice(0, 60), look: p.look, level: p.level.slice(0, 40), country: p.country?.slice(0, 60) ?? null, discoverable: p.discoverable, updated_at: new Date().toISOString() };
  // The age band keeps young learners' chats among young learners (Campus safeguarding). Older databases
  // without the column still save the rest.
  let { error } = await c.from("profiles").update(p.ageBand ? { ...row, age_band: p.ageBand } : row).eq("id", data.user.id);
  if (error && /age_band/.test(error.message)) ({ error } = await c.from("profiles").update(row).eq("id", data.user.id));
  if (error) throw new Error(error.message);
}

export async function findPeople(q: string): Promise<Person[]> {
  // Wisdawn's server first (by ID, number or name); the database's own search if the server key isn't set.
  const viaServer = await server<{ people: Person[] }>(`/api/friends/find?q=${encodeURIComponent(q)}`);
  if (viaServer) return viaServer.people;
  const { data, error } = await need().rpc("find_people", { q });
  if (error) throw new Error(error.message);
  return (data ?? []) as Person[];
}

/** This account's 10-digit Wisdawn number (given by the cloud), or null before it has one. */
export async function myWisNumber(): Promise<number | null> {
  const c = cloud();
  if (!c) return null;
  const { data: u } = await c.auth.getUser();
  if (!u.user) return null;
  const viaServer = await server<{ wis_number: number | null }>("/api/me/profile").catch(() => null);
  if (viaServer) return viaServer.wis_number;
  const { data, error } = await c.from("profiles").select("wis_number").eq("id", u.user.id).maybeSingle();
  if (error) return null;
  return (data?.wis_number as number | null) ?? null;
}

/** 1234567890 → "123 456 7890", easy to read out. */
export const formatWisNumber = (n: number | string) => String(n).replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");

export async function myFriends(): Promise<Friend[]> {
  const { data, error } = await need().rpc("my_friends");
  if (error) throw new Error(error.message);
  return (data ?? []) as Friend[];
}

/** People you might know: real Wisdawn learners of your own age circle (from Wisdawn's server). */
export async function suggestPeople(): Promise<Person[]> {
  const r = await server<{ people: Person[] }>("/api/friends/suggest");
  return r?.people ?? [];
}

export async function addFriend(id: string) {
  if (await server("/api/friends", { method: "POST", body: { action: "add", id } })) return;
  const c = need();
  const { data } = await c.auth.getUser();
  if (!data.user) throw new Error("Sign in to your Wisdawn account first.");
  const { error } = await c.from("friendships").insert({ requester: data.user.id, addressee: id });
  if (error && !/duplicate/i.test(error.message)) throw new Error(error.message);
}

export async function acceptFriend(id: string) {
  if (await server("/api/friends", { method: "POST", body: { action: "accept", id } })) return;
  const c = need();
  const { data } = await c.auth.getUser();
  const { error } = await c.from("friendships").update({ status: "accepted" }).eq("requester", id).eq("addressee", data.user?.id ?? "");
  if (error) throw new Error(error.message);
}

export async function removeFriend(id: string) {
  if (await server("/api/friends", { method: "POST", body: { action: "remove", id } })) return;
  const c = need();
  const { data } = await c.auth.getUser();
  const me = data.user?.id ?? "";
  const { error } = await c.from("friendships").delete().or(`and(requester.eq.${me},addressee.eq.${id}),and(requester.eq.${id},addressee.eq.${me})`);
  if (error) throw new Error(error.message);
}

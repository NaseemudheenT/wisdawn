"use client";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/client";
import { supabaseConfigured } from "@/lib/supabase-config";
import { useSyncExternalStore } from "react";
import { seal, unseal, type Sealed } from "@/lib/backup";

/**
 * The Wisdawn cloud account (Supabase).
 * - Sign in with an email code or link: the same account on every device.
 * - Your Wisdawn ID is claimed for you alone.
 * - Progress is kept in a vault that is locked on this device with your sync password
 *   (AES-256-GCM) before it is sent, so the server only ever holds locked data.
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

export async function sendSignInEmail(email: string) {
  const { error } = await need().auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${window.location.origin}/settings`,
    },
  });
  if (error) throw new Error(error.message);
}

export async function verifyEmailCode(email: string, code: string) {
  const { error } = await need().auth.verifyOtp({
    email,
    token: code.trim(),
    type: "email",
  });
  if (error)
    throw new Error(
      "That code is not right or has expired. Ask for a new one.",
    );
}

export async function signOutCloud() {
  await need().auth.signOut();
}

/**
 * Asks the Wisdawn cloud for this account's Wisdawn ID. The server makes it (first name + two words, no
 * numbers), keeps it unique across every account and never lets it change; the owner gets the owner ID.
 */
export async function assignWisdawnId(name: string): Promise<string> {
  const c = need();
  if (!user) throw new Error("Sign in first.");
  const { data, error } = await c.rpc("assign_wisdawn_id", { display: name });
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

export async function vaultInfo() {
  const c = need();
  if (!user) return null;
  const { data, error } = await c
    .from("vaults")
    .select("updated_at")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? new Date(data.updated_at as string) : null;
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

/* Friends ------------------------------------------------------------------ */

export type Person = { id: string; handle: string; display_name: string | null; look: unknown; level: string | null; country: string | null; wis_number?: number | null };
export type Friend = Person & { status: "pending" | "accepted"; incoming: boolean };

/** What others can see of you: name, avatar, level and country. Never progress or email. */
export async function publishProfile(p: { name: string; look: unknown; level: string; country?: string; discoverable: boolean; ageBand?: "child" | "teen" | "adult" }) {
  const c = need();
  const { data } = await c.auth.getUser();
  if (!data.user) throw new Error("Sign in to your Wisdawn account first.");
  const row: Record<string, unknown> = { display_name: p.name.slice(0, 60), look: p.look, level: p.level.slice(0, 40), country: p.country?.slice(0, 60) ?? null, discoverable: p.discoverable, updated_at: new Date().toISOString() };
  // The age band keeps young learners' chats among young learners (Campus safeguarding). Older databases
  // without the column still save the rest.
  let { error } = await c.from("profiles").update(p.ageBand ? { ...row, age_band: p.ageBand } : row).eq("id", data.user.id);
  if (error && /age_band/.test(error.message)) ({ error } = await c.from("profiles").update(row).eq("id", data.user.id));
  if (error) throw new Error(error.message);
}

export async function findPeople(q: string): Promise<Person[]> {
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

export async function addFriend(id: string) {
  const c = need();
  const { data } = await c.auth.getUser();
  if (!data.user) throw new Error("Sign in to your Wisdawn account first.");
  const { error } = await c.from("friendships").insert({ requester: data.user.id, addressee: id });
  if (error && !/duplicate/i.test(error.message)) throw new Error(error.message);
}

export async function acceptFriend(id: string) {
  const c = need();
  const { data } = await c.auth.getUser();
  const { error } = await c.from("friendships").update({ status: "accepted" }).eq("requester", id).eq("addressee", data.user?.id ?? "");
  if (error) throw new Error(error.message);
}

export async function removeFriend(id: string) {
  const c = need();
  const { data } = await c.auth.getUser();
  const me = data.user?.id ?? "";
  const { error } = await c.from("friendships").delete().or(`and(requester.eq.${me},addressee.eq.${id}),and(requester.eq.${id},addressee.eq.${me})`);
  if (error) throw new Error(error.message);
}

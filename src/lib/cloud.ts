"use client";

import {
  createClient,
  type SupabaseClient,
  type User,
} from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import { seal, unseal, type Sealed } from "@/lib/backup";

/**
 * The Wisdawn cloud account (Supabase).
 * - Sign in with an email code or link: the same account on every device.
 * - Your Wisdawn ID is claimed for you alone.
 * - Progress is kept in a vault that is locked on this device with your sync password
 *   (AES-256-GCM) before it is sent, so the server only ever holds locked data.
 * It works only when the site has NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY;
 * until then the screens say plainly that the cloud is not connected yet.
 */
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const cloudConfigured = Boolean(URL_ && KEY);

let client: SupabaseClient | null = null;
let user: User | null = null;
let ready = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function cloud() {
  if (!cloudConfigured) return null;
  if (!client) {
    // The session is kept under a name that does not start with "wisdawn", so it never goes
    // into backups or the vault.
    client = createClient(URL_, KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: "cloud-session-wisdawn",
      },
    });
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

/** Claims the Wisdawn ID for this cloud account. Throws if someone else has it. */
export async function claimHandle(handle: string, name: string) {
  const c = need();
  if (!user) throw new Error("Sign in first.");
  const { error } = await c
    .from("profiles")
    .upsert({
      id: user.id,
      handle,
      display_name: name,
      updated_at: new Date().toISOString(),
    });
  if (error)
    throw new Error(
      error.code === "23505"
        ? `The Wisdawn ID @${handle} belongs to someone else. Choose another in Settings.`
        : error.message,
    );
}

export async function handleAvailable(handle: string) {
  const { data, error } = await need().rpc("handle_available", { h: handle });
  if (error) throw new Error(error.message);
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

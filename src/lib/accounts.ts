/**
 * Accounts on this device, each with its own progress, and passkey sign-in (Face ID,
 * Touch ID, Windows Hello or a security key) through the browser's WebAuthn API.
 *
 * Honest scope: everything lives on this device. A passkey here locks and unlocks a
 * Wisdawn account on this device; signing in from another device, or the owner seeing every
 * learner live, needs the Wisdawn server, which is not connected yet.
 */
import { useSyncExternalStore } from "react";

export type Account = { id: string; name: string; created: string; passkey?: string; owner?: boolean; handle?: string };

const LIST = "wisdawn-accounts";
const CURRENT = "wisdawn-account-current";
const LEARNER = "wisdawn-learner";
const slot = (id: string) => `wisdawn-acct-${id}`;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const read = (): Account[] => {
  try {
    return JSON.parse(localStorage.getItem(LIST) ?? "[]") as Account[];
  } catch {
    return [];
  }
};
const write = (a: Account[]) => {
  localStorage.setItem(LIST, JSON.stringify(a));
  emit();
};
const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/** The first time, the learner already on this device becomes the first account. */
export function ensureAccounts(): Account[] {
  let list = read();
  if (!list.length) {
    let name = "Learner";
    try {
      name = (JSON.parse(localStorage.getItem(LEARNER) ?? "null") as { profile?: { name?: string } } | null)?.profile?.name || "Learner";
    } catch {}
    list = [{ id: newId(), name, created: new Date().toISOString() }];
    localStorage.setItem(LIST, JSON.stringify(list));
    localStorage.setItem(CURRENT, list[0].id);
  }
  if (!localStorage.getItem(CURRENT) || !list.some((a) => a.id === localStorage.getItem(CURRENT))) localStorage.setItem(CURRENT, list[0].id);
  return list;
}

export function currentAccountId() {
  return localStorage.getItem(CURRENT) ?? "";
}

let cache = "";
let snap: { list: Account[]; current: string } = { list: [], current: "" };
export function useAccounts() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => {
      const raw = `${localStorage.getItem(LIST) ?? ""}|${localStorage.getItem(CURRENT) ?? ""}`;
      if (raw !== cache) {
        cache = raw;
        snap = { list: read(), current: currentAccountId() };
      }
      return snap;
    },
    () => snap,
  );
}

function saveCurrentSlot() {
  const cur = currentAccountId();
  const data = localStorage.getItem(LEARNER);
  if (cur && data) localStorage.setItem(slot(cur), data);
}

/** Switch to another account on this device: its own progress, avatar and settings. */
export function switchAccount(id: string) {
  ensureAccounts();
  saveCurrentSlot();
  const data = localStorage.getItem(slot(id));
  if (data) localStorage.setItem(LEARNER, data);
  else localStorage.removeItem(LEARNER);
  localStorage.setItem(CURRENT, id);
  sessionStorage.removeItem(`wisdawn-unlocked-${id}`);
  emit();
  window.location.assign(data ? "/home" : "/setup");
}

export function createAccount(name: string) {
  const list = ensureAccounts();
  const a: Account = { id: newId(), name: name.trim() || "Learner", created: new Date().toISOString() };
  write([...list, a]);
  switchAccount(a.id);
}

export function renameCurrent(name: string) {
  const list = ensureAccounts();
  const cur = currentAccountId();
  write(list.map((a) => (a.id === cur ? { ...a, name } : a)));
}

export function removeAccount(id: string) {
  const list = ensureAccounts();
  if (list.length <= 1 || id === currentAccountId()) return false;
  localStorage.removeItem(slot(id));
  write(list.filter((a) => a.id !== id));
  return true;
}

/* Passkeys ------------------------------------------------------------------------------- */

const b64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));

export async function passkeySupported() {
  if (typeof window === "undefined" || !window.PublicKeyCredential) return false;
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

/** Creates a passkey for an account (the device asks for Face ID, Touch ID, a PIN or a key). */
export async function addPasskey(accountId: string, owner = false) {
  const list = ensureAccounts();
  const acct = list.find((a) => a.id === accountId);
  if (!acct) throw new Error("Account not found");
  const cred = (await navigator.credentials.create({
    publicKey: {
      challenge: random(32),
      rp: { name: "Wisdawn", id: location.hostname },
      user: { id: new TextEncoder().encode(`${accountId}${owner ? ":owner" : ""}`), name: `${acct.handle ? `@${acct.handle}` : acct.name}${owner ? " (owner)" : ""}`, displayName: acct.name },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
      ],
      authenticatorSelection: { userVerification: "required", residentKey: "required", requireResidentKey: true },
      timeout: 60000,
    },
  })) as PublicKeyCredential | null;
  if (!cred) throw new Error("No passkey was made");
  write(list.map((a) => (a.id === accountId ? { ...a, passkey: b64(cred.rawId), owner: owner || a.owner } : a)));
  sessionStorage.setItem(`wisdawn-unlocked-${accountId}`, "1");
  return true;
}

/** Asks the device to confirm it is really you, with the account's passkey. */
export async function verifyPasskey(accountId: string) {
  const acct = ensureAccounts().find((a) => a.id === accountId);
  if (!acct?.passkey) return true;
  const got = await navigator.credentials.get({
    publicKey: { challenge: random(32), rpId: location.hostname, allowCredentials: [{ type: "public-key", id: unb64(acct.passkey) }], userVerification: "required", timeout: 60000 },
  });
  if (!got) return false;
  sessionStorage.setItem(`wisdawn-unlocked-${accountId}`, "1");
  emit();
  return true;
}

export function removePasskey(accountId: string) {
  const list = ensureAccounts();
  write(list.map((a) => (a.id === accountId ? { ...a, passkey: undefined } : a)));
}

export function isUnlocked(accountId: string) {
  return sessionStorage.getItem(`wisdawn-unlocked-${accountId}`) === "1";
}

export function lockNow() {
  sessionStorage.removeItem(`wisdawn-unlocked-${currentAccountId()}`);
  emit();
}

/* Wisdawn ID ------------------------------------------------------------------------------- */

const ROYAL = ["crown", "dawn", "star", "sky", "royal", "sun", "moon", "river", "lion", "rose", "pearl", "oak"];

/** A Wisdawn ID is built from the learner's name: letters and the marks . _ - ~, never numbers. */
export function handleError(h: string) {
  if (!h) return "Choose your Wisdawn ID.";
  if (/\d/.test(h)) return "A Wisdawn ID uses letters, not numbers.";
  if (!/^[a-z][a-z._~-]{2,23}$/.test(h)) return "Use 3 to 24 letters; you may add . _ - or ~ between them.";
  const cur = currentAccountId();
  if (ensureAccounts().some((a) => a.handle === h && a.id !== cur)) return "That ID is already used on this device.";
  return "";
}

export function suggestHandle(name: string) {
  const base = name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .trim()
    .replace(/\s+/g, ".")
    .slice(0, 16) || "learner";
  const cur = currentAccountId();
  const taken = new Set(ensureAccounts().filter((a) => a.id !== cur).map((a) => a.handle));
  if (base.length >= 3 && !taken.has(base)) return base;
  for (const w of ROYAL) if (!taken.has(`${base}.${w}`)) return `${base}.${w}`;
  return `${base}.${ROYAL[0]}~${ROYAL[1]}`;
}

export function setHandle(accountId: string, handle: string, name?: string) {
  write(ensureAccounts().map((a) => (a.id === accountId ? { ...a, handle, ...(name ? { name } : {}) } : a)));
}

/**
 * Sign in with a passkey: the device shows its own Face ID, Touch ID or PIN prompt and tells
 * us which Wisdawn account on this device the passkey belongs to.
 */
export async function signInWithPasskey() {
  const got = (await navigator.credentials.get({ publicKey: { challenge: random(32), rpId: location.hostname, userVerification: "required", timeout: 60000 } })) as PublicKeyCredential | null;
  const handle = (got?.response as AuthenticatorAssertionResponse | undefined)?.userHandle;
  if (!got || !handle) return false;
  const id = new TextDecoder().decode(handle).replace(/:owner$/, "");
  const acct = ensureAccounts().find((a) => a.id === id);
  if (!acct) throw new Error("This passkey belongs to a Wisdawn account on another device.");
  sessionStorage.setItem(`wisdawn-unlocked-${id}`, "1");
  if (id === currentAccountId()) {
    emit();
    window.location.assign("/home");
  } else {
    saveCurrentSlot();
    const data = localStorage.getItem(slot(id));
    if (data) localStorage.setItem(LEARNER, data);
    localStorage.setItem(CURRENT, id);
    emit();
    window.location.assign(data ? "/home" : "/setup");
  }
  return true;
}

export function anyPasskey() {
  try {
    return read().some((a) => a.passkey);
  } catch {
    return false;
  }
}

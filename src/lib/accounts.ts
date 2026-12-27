/**
 * Accounts on this device, each with its own progress, and passkey sign-in (Face ID,
 * Touch ID, Windows Hello or a security key) through the browser's WebAuthn API.
 *
 * Honest scope: everything lives on this device. A passkey here locks and unlocks a
 * Wisdawn account on this device; signing in from another device, or the owner seeing every
 * learner live, needs the Wisdawn server, which is not connected yet.
 */
import { idNamePart, isWisdawnId, makeWisdawnId, OWNER_ID } from "./wisdawn-id";
import { useSyncExternalStore } from "react";

export type Account = {
  id: string;
  name: string;
  created: string;
  /** A passkey: a sign-in key (any device, phone or security key) chosen from the passkey picker. */
  passkey?: string;
  /** Face ID / Touch ID / fingerprint: this device's own biometric lock for this account. */
  faceId?: string;
  owner?: boolean;
  /** The Wisdawn ID: made by Wisdawn, never edited (see wisdawn-id.ts). */
  handle?: string;
  /** True once the Wisdawn cloud has confirmed this ID is reserved for this account worldwide. */
  idReserved?: boolean;
  /** The user handle of a key first made for the cloud and kept on this device when the cloud refused it. */
  keyHandle?: string;
};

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

/** Every account has a Wisdawn ID in the current form; old or hand-made IDs are replaced (the owner's
 * ID only ever comes from the Wisdawn cloud). */
function withIds(list: Account[]): Account[] {
  const taken = new Set(list.map((a) => a.handle).filter(isWisdawnId));
  let changed = false;
  const next = list.map((a) => {
    const ok = isWisdawnId(a.handle) && (a.handle !== OWNER_ID || a.idReserved);
    if (ok) return a;
    changed = true;
    const handle = makeWisdawnId(a.name, taken);
    taken.add(handle);
    return { ...a, handle, idReserved: false };
  });
  return changed ? next : list;
}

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
  const withId = withIds(list);
  if (withId !== list) {
    list = withId;
    localStorage.setItem(LIST, JSON.stringify(list));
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

/**
 * After the account is deleted for good: removes it from this device too (its progress, avatar, settings and
 * chat key), so it can't come back. Another account on this device opens if there is one; otherwise Wisdawn starts
 * fresh at setup.
 */
export function forgetCurrentAccount() {
  const list = ensureAccounts();
  const cur = currentAccountId();
  const rest = list.filter((a) => a.id !== cur);
  for (const k of [slot(cur), LEARNER, "wisdawn-chat-key", "wisdawn-chat-recent", "wisdawn-chat-unread", "wisdawn-cloud-synced", "wisdawn-last-signin"]) localStorage.removeItem(k);
  sessionStorage.removeItem(`wisdawn-unlocked-${cur}`);
  if (rest.length) {
    localStorage.setItem(LIST, JSON.stringify(rest));
    const data = localStorage.getItem(slot(rest[0].id));
    if (data) localStorage.setItem(LEARNER, data);
    localStorage.setItem(CURRENT, rest[0].id);
    emit();
    window.location.assign(data ? "/home" : "/setup");
    return;
  }
  localStorage.removeItem(LIST);
  localStorage.removeItem(CURRENT);
  emit();
  window.location.assign("/");
}

/**
 * After signing in to a Wisdawn cloud account on this device: open this device's account for that Wisdawn ID (making
 * one if needed) without leaving the page. The account open before is kept, with its progress, if it is someone
 * else's; a fresh, unnamed one is simply reused. Returns the account's id.
 */
export function adoptCloudAccount(handle: string | null, name: string) {
  const list = ensureAccounts();
  const cur = currentAccountId();
  const same = handle ? list.find((a) => a.handle === handle) : undefined;
  const current = list.find((a) => a.id === cur);
  const curHasProfile = (() => {
    try {
      return Boolean((JSON.parse(localStorage.getItem(LEARNER) ?? "null") as { profile?: unknown } | null)?.profile);
    } catch {
      return false;
    }
  })();
  let id: string;
  if (same) id = same.id;
  else if (current && (!curHasProfile || (handle && current.handle === handle) || current.name.trim().toLowerCase() === name.trim().toLowerCase())) id = current.id;
  else {
    const a: Account = { id: newId(), name, created: new Date().toISOString() };
    write([...list, a]);
    id = a.id;
  }
  if (id !== cur) {
    saveCurrentSlot();
    localStorage.removeItem(LEARNER);
    localStorage.setItem(CURRENT, id);
  }
  write(ensureAccounts().map((a) => (a.id === id ? { ...a, name, ...(handle ? { handle, idReserved: true } : {}) } : a)));
  sessionStorage.setItem(`wisdawn-unlocked-${id}`, "1");
  emit();
  return id;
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

/**
 * Face ID (also Touch ID, a fingerprint or Windows Hello): the device's own biometric sensor locks this
 * account on this device. It is bound to this device's built-in authenticator and never shown in sign-in pickers.
 */
export async function addFaceId(accountId: string, owner = false) {
  const list = ensureAccounts();
  const acct = list.find((a) => a.id === accountId);
  if (!acct) throw new Error("Account not found");
  const cred = (await navigator.credentials.create({
    publicKey: {
      challenge: random(32),
      rp: { name: "Wisdawn", id: location.hostname },
      user: { id: new TextEncoder().encode(`${accountId}:face`), name: `${acct.handle ? `${acct.handle}` : acct.name} (Face ID)`, displayName: acct.name },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
      ],
      authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged", requireResidentKey: false },
      timeout: 60000,
    },
  })) as PublicKeyCredential | null;
  if (!cred) throw new Error("Face ID was not set up");
  write(list.map((a) => (a.id === accountId ? { ...a, faceId: b64(cred.rawId), owner: owner || a.owner } : a)));
  sessionStorage.setItem(`wisdawn-unlocked-${accountId}`, "1");
  return true;
}

/** Face ID check: the device's sensor confirms it is you, for this account only. */
export async function verifyFaceId(accountId: string) {
  const acct = ensureAccounts().find((a) => a.id === accountId);
  if (!acct?.faceId) return true;
  const got = await navigator.credentials.get({
    publicKey: {
      challenge: random(32),
      rpId: location.hostname,
      allowCredentials: [{ type: "public-key", id: unb64(acct.faceId), transports: ["internal"] }],
      userVerification: "required",
      timeout: 60000,
    },
  });
  if (!got) return false;
  sessionStorage.setItem(`wisdawn-unlocked-${accountId}`, "1");
  emit();
  return true;
}

export function removeFaceId(accountId: string) {
  write(ensureAccounts().map((a) => (a.id === accountId ? { ...a, faceId: undefined } : a)));
}

/**
 * "Is it really you?" before anything that can't be undone or that weakens security (deleting the account or its
 * data, removing Face ID or a passkey): asks the account's Face ID or passkey. Accounts with no key pass.
 */
export async function confirmItsYou(accountId: string) {
  const acct = ensureAccounts().find((a) => a.id === accountId);
  if (!acct || !(acct.faceId || acct.passkey)) return true;
  try {
    return await unlockAccount(accountId);
  } catch {
    return false;
  }
}

/** Unlock an account: Face ID if it has it, otherwise its passkey. */
export async function unlockAccount(accountId: string) {
  const acct = ensureAccounts().find((a) => a.id === accountId);
  const ok = acct?.faceId ? await verifyFaceId(accountId) : await verifyPasskey(accountId);
  // Unlocked until the learner locks it again.
  if (ok) localStorage.removeItem(LOCKED(accountId));
  return ok;
}

/** Is this account locked behind Face ID or a passkey? */
export const hasLock = (a?: Account) => Boolean(a?.faceId || a?.passkey);

/**
 * A passkey: a sign-in key kept by the device's password manager (or a phone or security key). It signs in
 * from the passkey picker, without a password, and can be used from another device by scanning a code.
 */
export async function addPasskey(accountId: string, owner = false) {
  const list = ensureAccounts();
  const acct = list.find((a) => a.id === accountId);
  if (!acct) throw new Error("Account not found");
  const cred = (await navigator.credentials.create({
    publicKey: {
      challenge: random(32),
      rp: { name: "Wisdawn", id: location.hostname },
      user: { id: new TextEncoder().encode(`${accountId}${owner ? ":owner" : ""}`), name: `${acct.handle ? `${acct.handle}` : acct.name}${owner ? " (owner)" : ""}`, displayName: acct.name },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
      ],
      authenticatorSelection: { userVerification: "required", residentKey: "required", requireResidentKey: true },
      hints: ["client-device", "hybrid", "security-key"],
      timeout: 60000,
    } as PublicKeyCredentialCreationOptions,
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

/**
 * After the one setup, Wisdawn opens freely on this device: no Face ID or passkey every time. Face ID and passkeys
 * are for signing in on another device, and for the lock the learner chooses ("Lock now"), which stays until
 * they unlock it with Face ID or their passkey.
 */
const LOCKED = (id: string) => `wisdawn-locked-${id}`;
export function isUnlocked(accountId: string) {
  try {
    return localStorage.getItem(LOCKED(accountId)) !== "1" || sessionStorage.getItem(`wisdawn-unlocked-${accountId}`) === "1";
  } catch {
    return true;
  }
}

/** Has the learner locked this account on this device ("Lock now")? */
export function isLocked(accountId: string) {
  return !isUnlocked(accountId);
}

export function lockNow() {
  const id = currentAccountId();
  sessionStorage.removeItem(`wisdawn-unlocked-${id}`);
  localStorage.setItem(LOCKED(id), "1");
  emit();
}

/* Wisdawn ID ------------------------------------------------------------------------------- */

/** The learner's name changed (or a new account): keep the ID unless it was never made from a name yet. */
export function setAccountName(accountId: string, name: string) {
  const list = ensureAccounts();
  write(list.map((a) => (a.id === accountId ? { ...a, name } : a)));
}

/** The Wisdawn cloud has given this account its worldwide ID (it may differ from the one made on the device). */
export function setReservedId(accountId: string, handle: string) {
  write(ensureAccounts().map((a) => (a.id === accountId ? { ...a, handle, idReserved: true } : a)));
}

/** The ID the account will have once setup finishes (made now if needed), for showing during setup. */
export function previewId(accountId: string, name: string) {
  const list = ensureAccounts();
  const me = list.find((a) => a.id === accountId);
  if (me?.idReserved && isWisdawnId(me.handle)) return me.handle;
  if (me && isWisdawnId(me.handle) && idNamePart(me.name) === idNamePart(name)) return me.handle;
  const taken = new Set(list.filter((a) => a.id !== accountId).map((a) => a.handle).filter(isWisdawnId));
  return makeWisdawnId(name, taken);
}

/** Save the ID shown during setup (only if the cloud has not already reserved one). */
export function fixId(accountId: string, name: string, handle: string) {
  write(ensureAccounts().map((a) => (a.id === accountId ? (a.idReserved ? { ...a, name } : { ...a, name, handle }) : a)));
}

/**
 * Sign in with a passkey: the device shows its own Face ID, Touch ID or PIN prompt and tells
 * us which Wisdawn account on this device the passkey belongs to.
 */
export async function signInWithPasskey() {
  const got = (await navigator.credentials.get({ publicKey: { challenge: random(32), rpId: location.hostname, userVerification: "required", timeout: 60000 } })) as PublicKeyCredential | null;
  const handle = (got?.response as AuthenticatorAssertionResponse | undefined)?.userHandle;
  if (!got || !handle) return false;
  if (!openFromPasskey(handle)) throw new Error("This passkey belongs to a Wisdawn account on another device.");
  return true;
}

/** Which account on this device a passkey belongs to (from its user handle), or null. */
export function localAccountForHandle(handle: ArrayBuffer) {
  const id = new TextDecoder().decode(handle).replace(/:(owner|face)$/, "");
  const raw = b64(handle);
  return ensureAccounts().find((a) => a.id === id || a.keyHandle === raw) ?? null;
}

/**
 * Keeps a key the person has just made as this device's lock for the account, without asking the device for a
 * second key (a second prompt straight after a network wait is refused by Safari and confuses everyone). Used when
 * the key was made for the Wisdawn cloud but the cloud didn't accept it.
 */
export function adoptKey(accountId: string, kind: "face" | "passkey", rawId: ArrayBuffer, userHandle: ArrayBuffer) {
  write(ensureAccounts().map((a) => (a.id === accountId ? { ...a, ...(kind === "face" ? { faceId: b64(rawId) } : { passkey: b64(rawId) }), keyHandle: b64(userHandle) } : a)));
  sessionStorage.setItem(`wisdawn-unlocked-${accountId}`, "1");
}

/** Opens the device account a verified passkey belongs to. Returns false if it isn't on this device. */
export function openFromPasskey(handle: ArrayBuffer) {
  const acct = localAccountForHandle(handle);
  if (!acct) return false;
  const id = acct.id;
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

/** Accounts on this device that Face ID can open. */
export function faceIdAccounts() {
  try {
    return read().filter((a) => a.faceId);
  } catch {
    return [];
  }
}

/** Open an account with Face ID: the sensor confirms it is you, then the account opens. */
export async function signInWithFaceId(accountId: string) {
  const ok = await verifyFaceId(accountId);
  if (!ok) return false;
  if (accountId !== currentAccountId()) {
    saveCurrentSlot();
    const data = localStorage.getItem(slot(accountId));
    if (data) localStorage.setItem(LEARNER, data);
    localStorage.setItem(CURRENT, accountId);
  }
  emit();
  return true;
}

/** Open an account that has just been recognised (camera face sign-in): switch to it and mark it unlocked. */
export function enterAccount(accountId: string) {
  if (accountId !== currentAccountId()) {
    saveCurrentSlot();
    const data = localStorage.getItem(slot(accountId));
    if (data) localStorage.setItem(LEARNER, data);
    localStorage.setItem(CURRENT, accountId);
  }
  sessionStorage.setItem(`wisdawn-unlocked-${accountId}`, "1");
  emit();
}

/** Any account here locked with Face ID or a passkey. */
export function anyLock() {
  try {
    return read().some((a) => a.faceId || a.passkey);
  } catch {
    return false;
  }
}

export function anyPasskey() {
  try {
    return read().some((a) => a.passkey);
  } catch {
    return false;
  }
}

/**
 * Why Face ID or a passkey didn't work, in plain words, with the device's own error name so it can be reported.
 * The most common causes on iPad: the prompt was closed or timed out, iCloud Keychain is off (Apple keeps
 * passkeys there, so Face ID can't make one without it), or Wisdawn is open inside another app's browser.
 */
export function keyErrorMessage(e: unknown): string {
  const name = (e as { name?: string })?.name ?? "";
  const inApp = typeof navigator !== "undefined" && /FBAN|FBAV|Instagram|Line\/|WhatsApp|GSA\//.test(navigator.userAgent);
  if (inApp) return "Open Wisdawn in Safari or Chrome to use your passkey.";
  // Short, calm messages: what happened and what to do. No technical codes on screen.
  switch (name) {
    case "NotAllowedError":
    case "AbortError":
      return "Sign-in was cancelled or timed out. Try again, or use your Wisdawn ID and password.";
    case "InvalidStateError":
      return "This device already has a passkey for this account. Use “Open my account” instead.";
    case "SecurityError":
      return "Open Wisdawn from its usual link to use your passkey.";
    case "NotSupportedError":
      return "This browser can't use passkeys. Use Safari, Chrome or Edge, or your Wisdawn ID and password.";
    default:
      return e instanceof Error && e.message && !/^[A-Z][a-zA-Z]+Error\b/.test(e.message) ? e.message : "That didn't work. Try again.";
  }
}

"use client";

/**
 * Wisdawn accounts are made with a passkey or Face ID only: no email, no password.
 *
 * With the Wisdawn cloud (Supabase Auth passkeys, beta since May 2026):
 *   1. an account is opened for the learner (Supabase anonymous sign-in: a permanent user with no email),
 *   2. the device makes a passkey for it (Face ID = this device's own sensor; Passkey = the password manager,
 *      phone or security key, synced to the learner's other devices),
 *   3. Supabase verifies it and keeps the public key. Signing in later, on any device, is one passkey prompt.
 * The private key never leaves the learner's device.
 *
 * The cloud needs two switches in the Supabase dashboard (Authentication → Sign In / Providers): "Allow anonymous
 * sign-ins" and "Passkeys" with this site as the relying party. Until they are on, the account is made on this
 * device (accounts.ts), locked with the same Face ID or passkey, and says so.
 *
 * Safari only shows the Face ID prompt straight from a tap, so `prepare()` does the network work first (when the
 * account step opens) and `create()` goes straight to the prompt.
 */
import { cloud, cloudConfigured } from "./cloud";
import { addFaceId, addPasskey, adoptKey, currentAccountId, ensureAccounts, localAccountForHandle, openFromPasskey } from "./accounts";

export type KeyKind = "face" | "passkey";
type Prepared = { challengeId: string; options: Record<string, unknown>; expires: number };

const b64u = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

/**
 * The name of this device's own sensor, for buttons and messages: Face ID on iPhone and iPad, Touch ID on a Mac,
 * Windows Hello on Windows, fingerprint or face unlock on Android.
 */
export function biometricName(): string {
  if (typeof navigator === "undefined") return "Face ID";
  const ua = navigator.userAgent;
  const touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1; // iPad asking for the desktop site
  if (/iPhone|iPad|iPod/.test(ua) || touchMac) return "Face ID";
  if (/Macintosh|Mac OS X/.test(ua)) return "Touch ID";
  if (/Windows/.test(ua)) return "Windows Hello";
  if (/Android/.test(ua)) return "fingerprint or face unlock";
  return "your device's sign-in";
}

/** After signing in with a phone (scanning a code), offer this device its own sensor so next time is one touch. */
export const OFFER_KEY = "wisdawn-offer-device-key";
export const OFFER_EVENT = "wisdawn-offer-device-key";

let prepared: Prepared | null = null;
let preparing: Promise<Prepared | null> | null = null;
let prepRefresh: number | undefined;

/**
 * Why the Wisdawn cloud's passkeys can't be used on this site right now, in plain words with the cloud's own
 * error, or null when they can. Shown under the sign-in buttons and in the owner's setup check, so a settings
 * problem is never mistaken for "Face ID is broken".
 */
let issue: string | null = null;
export const passkeyIssue = () => issue;

/**
 * A passkey only works on the site it was made for (its relying party). When the cloud's passkey settings name
 * another site (often the address used while building the app), the device refuses every prompt with a
 * SecurityError, so Wisdawn checks first and says exactly what to change.
 */
function wrongSite(rpId: unknown) {
  if (typeof rpId !== "string" || !rpId || typeof location === "undefined") return null;
  const host = location.hostname;
  if (host === rpId || host.endsWith(`.${rpId}`)) return null;
  return `The Wisdawn cloud's passkeys are set up for "${rpId}", but Wisdawn is open at "${host}". In Supabase's Authentication settings, set the passkey relying party ID to ${host} and its allowed origin to ${location.origin}.`;
}

/**
 * Remembers on this device that its account lives in the Wisdawn cloud, so a later sign-in opens that same
 * account with its passkey instead of making a new one.
 */
export function markCloudAccount(handle?: string | null, name?: string | null) {
  try {
    const me = ensureAccounts().find((a) => a.id === currentAccountId());
    const prev = JSON.parse(localStorage.getItem("wisdawn-last-signin") ?? "null") as { handle?: string; name?: string } | null;
    localStorage.setItem(
      "wisdawn-last-signin",
      JSON.stringify({ handle: handle ?? prev?.handle ?? me?.handle ?? null, name: name ?? prev?.name ?? me?.name ?? null, at: new Date().toISOString() }),
    );
  } catch {}
}

/** Opens the cloud account and fetches a passkey challenge, so the tap can go straight to Face ID. */
export function prepare(): Promise<Prepared | null> {
  if (prepared && prepared.expires * 1000 > Date.now() + 20000) return Promise.resolve(prepared);
  if (preparing) return preparing;
  preparing = (async () => {
    const c = cloudConfigured ? cloud() : null;
    if (!c) return null;
    try {
      const { data: s } = await c.auth.getSession();
      if (!s.session) {
        const { error } = await c.auth.signInAnonymously();
        if (error) {
          issue = `The Wisdawn cloud couldn't open a new account (${error.message}). In Supabase, anonymous sign-ins must be allowed.`;
          return null;
        }
      }
      const { data, error } = await c.auth.passkey.startRegistration();
      if (error || !data) {
        issue = `The Wisdawn cloud couldn't start a passkey${error ? ` (${error.message})` : ""}. In Supabase, passkeys must be switched on.`;
        return null;
      }
      const site = wrongSite((data.options as { rp?: { id?: string } }).rp?.id);
      if (site) {
        issue = site;
        return null;
      }
      issue = null;
      prepared = { challengeId: data.challenge_id, options: data.options as unknown as Record<string, unknown>, expires: data.expires_at };
      // The challenge lasts a few minutes: fetch a fresh one shortly before it runs out, so a tap after a long look
      // at the account card still makes the key in the cloud (and not only on this device).
      if (typeof window !== "undefined") {
        window.clearTimeout(prepRefresh);
        prepRefresh = window.setTimeout(() => void prepare(), Math.max(30_000, data.expires_at * 1000 - Date.now() - 15_000));
      }
      return prepared;
    } catch (e) {
      issue = `The Wisdawn cloud couldn't be reached (${e instanceof Error ? e.message : "no answer"}).`;
      return null;
    } finally {
      preparing = null;
    }
  })();
  return preparing;
}

/** Turns the server's JSON options into what navigator.credentials.create() expects. */
/**
 * The name a passkey carries on the device (Face ID, iCloud Keychain, Google Password Manager, Windows Hello): the
 * account's Wisdawn ID, with the person's name as its display name, so every passkey says which account it opens.
 * Only the label changes; the key itself stays bound to the account's own code, so sign-in is unaffected.
 */
export type KeyLabel = { id?: string | null; name?: string | null };
function labelFor(label?: KeyLabel): KeyLabel {
  if (label?.id || label?.name) return label;
  const me = ensureAccounts().find((a) => a.id === currentAccountId());
  return { id: me?.handle ?? null, name: me?.name ?? null };
}

function creationOptions(o: Record<string, unknown>, kind: KeyKind, label?: KeyLabel): PublicKeyCredentialCreationOptions {
  const opts = structuredClone(o) as Record<string, unknown> & {
    challenge: string;
    user: { id: string; name: string; displayName: string };
    excludeCredentials?: { id: string; type: "public-key"; transports?: AuthenticatorTransport[] }[];
    authenticatorSelection?: AuthenticatorSelectionCriteria;
  };
  const sel: AuthenticatorSelectionCriteria = { ...(opts.authenticatorSelection ?? {}), residentKey: "required", requireResidentKey: true, userVerification: "required" };
  if (kind === "face") sel.authenticatorAttachment = "platform";
  else delete sel.authenticatorAttachment;
  return {
    ...(opts as unknown as PublicKeyCredentialCreationOptions),
    challenge: fromB64u(opts.challenge),
    user: (() => {
      const l = labelFor(label);
      const name = l.id || l.name || opts.user.name;
      const display = l.name && l.id ? `${l.name} (${l.id})` : l.name || l.id || opts.user.displayName || name;
      return { ...opts.user, id: fromB64u(opts.user.id), name: name || "Wisdawn", displayName: display || "Wisdawn" };
    })(),
    excludeCredentials: (opts.excludeCredentials ?? []).map((c) => ({ ...c, id: fromB64u(c.id) })),
    authenticatorSelection: sel,
    ...(kind === "passkey" ? { hints: ["client-device", "hybrid", "security-key"] } : { hints: ["client-device"] }),
  } as PublicKeyCredentialCreationOptions;
}

function toJSON(cred: PublicKeyCredential) {
  const r = cred.response as AuthenticatorAttestationResponse;
  return {
    id: cred.id,
    rawId: b64u(cred.rawId),
    type: "public-key" as const,
    response: {
      clientDataJSON: b64u(r.clientDataJSON),
      attestationObject: b64u(r.attestationObject),
      transports: typeof r.getTransports === "function" ? (r.getTransports() as AuthenticatorTransport[]) : [],
    },
    clientExtensionResults: cred.getClientExtensionResults(),
    authenticatorAttachment: (cred.authenticatorAttachment ?? undefined) as AuthenticatorAttachment | undefined,
  };
}

export type Created = { where: "cloud" | "device"; note?: string };

/**
 * Makes the account's key. Call straight from the learner's tap. Uses the cloud when it was prepared; otherwise
 * locks the account on this device.
 */
export async function create(kind: KeyKind, label?: KeyLabel): Promise<Created> {
  const p = prepared && prepared.expires * 1000 > Date.now() ? prepared : null;
  const local = currentAccountId() || ensureAccounts()[0].id;
  if (p) {
    const publicKey = creationOptions(p.options, kind, label);
    const cred = (await navigator.credentials.create({ publicKey })) as PublicKeyCredential | null;
    if (!cred) throw new Error("No key was made");
    const c = cloud()!;
    const { error } = await c.auth.passkey.verifyRegistration({ challengeId: p.challengeId, credential: toJSON(cred) as never });
    prepared = null;
    if (typeof window !== "undefined") window.clearTimeout(prepRefresh);
    if (!error) {
      markCloudAccount(label?.id ?? null, label?.name ?? null);
      return { where: "cloud" };
    }
    // The key exists on the device but the cloud refused it: that same key locks the account on this device (no
    // second prompt), and Wisdawn says why the cloud refused.
    issue = `The Wisdawn cloud didn't accept the new key (${error.message}).`;
    adoptKey(local, kind, cred.rawId, publicKey.user.id as ArrayBuffer);
    return { where: "device", note: `Saved on this device. ${issue}` };
  }
  await (kind === "face" ? addFaceId(local) : addPasskey(local));
  return { where: "device", note: `Saved on this device. ${issue ?? "Your account becomes permanent on every device when the Wisdawn cloud's passkeys are switched on."}` };
}

/**
 * Adds Face ID or a passkey to the Wisdawn cloud account that is signed in now (Settings). Unlike create(),
 * it never falls back to this device: if the cloud can't take the key, it says why.
 */
export async function addCloudKey(kind: KeyKind, label?: KeyLabel) {
  const p = prepared && prepared.expires * 1000 > Date.now() ? prepared : null;
  if (!p) {
    void prepare();
    throw new Error(issue ?? "Wisdawn is still getting ready. Tap again in a moment.");
  }
  const cred = (await navigator.credentials.create({ publicKey: creationOptions(p.options, kind, label) })) as PublicKeyCredential | null;
  if (!cred) throw new Error("No key was made. Tap again.");
  const { error } = await cloud()!.auth.passkey.verifyRegistration({ challengeId: p.challengeId, credential: toJSON(cred) as never });
  prepared = null;
  window.clearTimeout(prepRefresh);
  if (error) throw new Error(`The Wisdawn cloud didn't accept that key (${error.message}). Try again.`);
  markCloudAccount();
}

/** Sign in to a Wisdawn account on any device with its passkey (cloud), one prompt. */
export async function signInEverywhere(): Promise<boolean> {
  const c = cloudConfigured ? cloud() : null;
  if (!c) return false;
  const { data, error } = await c.auth.signInWithPasskey();
  return !error && Boolean(data?.session);
}

let signInRefresh: number | undefined;
type SignInPrep = { challengeId: string; options: Record<string, unknown> & { challenge: string; rpId?: string; allowCredentials?: { id: string; type: "public-key"; transports?: AuthenticatorTransport[] }[] }; expires: number };
let signInPrep: SignInPrep | null = null;

/** Fetch the cloud's sign-in challenge before the tap (the sign-in page calls this when it opens). */
export async function prepareSignIn() {
  const c = cloudConfigured ? cloud() : null;
  if (!c) return false;
  try {
    const { data, error } = await c.auth.passkey.startAuthentication();
    if (error || !data) {
      issue = `The Wisdawn cloud couldn't start a passkey sign-in${error ? ` (${error.message})` : ""}. In Supabase, passkeys must be switched on.`;
      return false;
    }
    const opts = data.options as unknown as SignInPrep["options"];
    const site = wrongSite(opts.rpId);
    if (site) {
      issue = site;
      return false;
    }
    issue = null;
    signInPrep = { challengeId: data.challenge_id, options: opts, expires: data.expires_at };
    // Challenges last a few minutes: keep a fresh one ready while the page stays open, so a late tap still works.
    if (typeof window !== "undefined") {
      window.clearTimeout(signInRefresh);
      signInRefresh = window.setTimeout(() => void prepareSignIn(), Math.max(30_000, data.expires_at * 1000 - Date.now() - 30_000));
    }
    return true;
  } catch (e) {
    issue = `The Wisdawn cloud couldn't be reached (${e instanceof Error ? e.message : "no answer"}).`;
    return false;
  }
}

/**
 * One tap, one Face ID or passkey prompt, then the right account opens: a Wisdawn cloud account (any device) or
 * the account on this device the passkey belongs to. Call straight from the tap, with no waiting before it, so
 * Safari shows the prompt.
 */
export async function signInOnce(): Promise<"cloud" | "device" | "none"> {
  const prep = signInPrep && signInPrep.expires * 1000 > Date.now() ? signInPrep : null;
  const o = prep?.options;
  const got = (await navigator.credentials.get({
    publicKey: {
      challenge: o ? fromB64u(o.challenge) : crypto.getRandomValues(new Uint8Array(32)),
      rpId: o?.rpId ?? location.hostname,
      userVerification: "required",
      timeout: 60000,
      // This device's own sensor first (Face ID, Touch ID, Windows Hello, fingerprint); a phone only if it has none.
      hints: ["client-device", "hybrid"],
    } as PublicKeyCredentialRequestOptions,
  })) as PublicKeyCredential | null;
  if (!got) return "none";
  // Signed in with another device (a phone, by scanning): offer this device its own sensor for next time.
  if (got.authenticatorAttachment === "cross-platform") {
    void PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.()
      .then((ok) => {
        if (!ok) return;
        try {
          sessionStorage.setItem(OFFER_KEY, "1");
        } catch {}
        window.dispatchEvent(new Event(OFFER_EVENT));
      })
      .catch(() => {});
  }
  const r = got.response as AuthenticatorAssertionResponse;
  if (r.userHandle && localAccountForHandle(r.userHandle)) {
    openFromPasskey(r.userHandle);
    return "device";
  }
  if (!prep) {
    // The cloud's challenge wasn't ready (or had run out): get a fresh one for the next tap and say why.
    const ok = await prepareSignIn();
    throw new Error(ok ? "Wisdawn needed a fresh sign-in code. Tap once more." : (issue ?? "The Wisdawn cloud isn't answering. Check the connection and tap again."));
  }
  const c = cloud()!;
  const { data, error } = await c.auth.passkey.verifyAuthentication({
    challengeId: prep.challengeId,
    credential: {
      id: got.id,
      rawId: b64u(got.rawId),
      type: "public-key",
      response: {
        clientDataJSON: b64u(r.clientDataJSON),
        authenticatorData: b64u(r.authenticatorData),
        signature: b64u(r.signature),
        userHandle: r.userHandle ? b64u(r.userHandle) : undefined,
      },
      clientExtensionResults: got.getClientExtensionResults(),
      authenticatorAttachment: got.authenticatorAttachment ?? undefined,
    } as never,
  });
  signInPrep = null;
  void prepareSignIn();
  if (error || !data?.session) {
    const expired = /expired/i.test(error?.message ?? "");
    throw new Error(expired ? "That sign-in code ran out. Tap once more." : `Wisdawn couldn't confirm that passkey${error ? ` (${error.message})` : ""}. Tap again.`);
  }
  markCloudAccount();
  return "cloud";
}

/** Can this browser make passkeys with the device's own sensor (Face ID, Touch ID, Windows Hello)? */
export async function deviceKeyReady() {
  if (typeof window === "undefined" || !window.PublicKeyCredential) return { face: false, passkey: false };
  let face = false;
  try {
    face = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {}
  return { face, passkey: true };
}

/** For tests: the options a new passkey is created with. */
export const creationOptionsForTest = creationOptions;

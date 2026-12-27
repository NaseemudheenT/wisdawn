/**
 * Getting back into a Wisdawn account without email: a one-time sign-in code made by a device that is still signed
 * in (or by the owner, for someone who has lost every device), and recovery codes the learner saves. Server only:
 * the service key never leaves the server, codes are never logged, and a recovery code is stored only as a hash in
 * the account's app_metadata (no new table).
 */
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { SUPABASE_URL } from "@/lib/supabase-config";
import { admin, adminHeaders } from "@/lib/server/supabase-admin";
import { cleanId, loginAlias } from "@/lib/password-login";

const authAdmin = (path: string, init: RequestInit = {}) =>
  fetch(`${SUPABASE_URL}/auth/v1/admin/${path}`, { ...init, cache: "no-store", headers: { ...adminHeaders(), "content-type": "application/json", ...(init.headers ?? {}) } });

export async function handleOf(uid: string): Promise<string | null> {
  if (!/^[0-9a-f-]{36}$/i.test(uid)) return null;
  const r = await admin(`profiles?id=eq.${uid}&select=handle`);
  return r.ok ? (((await r.json()) as { handle?: string | null }[])[0]?.handle ?? null) : null;
}
export async function uidOf(handle: string): Promise<string | null> {
  const h = cleanId(handle);
  if (!/^[a-z0-9._-]{2,40}$/.test(h)) return null;
  const r = await admin(`profiles?handle=eq.${encodeURIComponent(h)}&select=id`);
  return r.ok ? (((await r.json()) as { id?: string }[])[0]?.id ?? null) : null;
}

/**
 * A one-time sign-in for an account: its private login name (made from the Wisdawn ID, confirmed by the server so no
 * mail is ever sent) gets a fresh one-time code. Returns the short code a person can type, and the token for a QR
 * code. Either works once, until it expires (the cloud's OTP lifetime).
 */
export async function oneTimeSignIn(uid: string, handle: string): Promise<{ code: string; token: string } | null> {
  const email = loginAlias(handle);
  const up = await authAdmin(`users/${uid}`, { method: "PUT", body: JSON.stringify({ email, email_confirm: true }) });
  if (!up.ok) return null;
  const r = await authAdmin("generate_link", { method: "POST", body: JSON.stringify({ type: "magiclink", email }) });
  if (!r.ok) return null;
  const j = (await r.json()) as { email_otp?: string; hashed_token?: string; properties?: { email_otp?: string; hashed_token?: string } };
  const code = j.properties?.email_otp ?? j.email_otp;
  const token = j.properties?.hashed_token ?? j.hashed_token;
  return code && token ? { code, token } : null;
}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L
export const normalizeRecovery = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
const hashOf = (code: string) => createHash("sha256").update(`wisdawn-recovery:${normalizeRecovery(code)}`).digest("hex");

/** A new recovery code (about 100 bits of randomness), shown once; only its hash is kept. Replaces any older code. */
export async function newRecoveryCode(uid: string): Promise<string | null> {
  const bytes = randomBytes(20);
  const chars = [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join("");
  const code = chars.match(/.{4}/g)!.join("-");
  const r = await authAdmin(`users/${uid}`, { method: "PUT", body: JSON.stringify({ app_metadata: { recovery_hash: hashOf(code), recovery_at: new Date().toISOString() } }) });
  return r.ok ? code : null;
}

/** Does this recovery code belong to the account? Used once: a match clears it. */
export async function redeemRecoveryCode(uid: string, code: string): Promise<boolean> {
  if (normalizeRecovery(code).length !== 20) return false;
  const r = await authAdmin(`users/${uid}`);
  if (!r.ok) return false;
  const u = (await r.json()) as { app_metadata?: { recovery_hash?: string | null } };
  const stored = u.app_metadata?.recovery_hash;
  if (!stored) return false;
  const a = Buffer.from(stored);
  const b = Buffer.from(hashOf(code));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  await authAdmin(`users/${uid}`, { method: "PUT", body: JSON.stringify({ app_metadata: { recovery_hash: null, recovery_at: null } }) });
  return true;
}

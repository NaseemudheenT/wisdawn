"use client";

/**
 * Getting back into a Wisdawn account in the browser (no email anywhere): a one-time code from a device that is still
 * signed in (or from the owner), a QR sign-in link, or a saved recovery code. The server routes are under
 * /api/account; this file signs the device in with what they return.
 */
import { cleanId, loginAlias } from "./password-login";

async function client() {
  const { cloud } = await import("./cloud");
  const c = cloud();
  if (!c) throw new Error("The Wisdawn cloud isn't available right now.");
  return c;
}
async function bearer() {
  const c = await client();
  const token = (await c.auth.getSession()).data.session?.access_token;
  if (!token) throw new Error("Sign in on this device first.");
  return { authorization: `Bearer ${token}`, "content-type": "application/json" };
}
const friendly = (message?: string) =>
  /expired|invalid|otp|token/i.test(message ?? "")
    ? "That code didn't work. It may have expired or been used already: make a new one."
    : /rate limit|too many/i.test(message ?? "")
      ? "Too many tries. Wait a few minutes and try again."
      : message
        ? `Couldn't sign in (${message}).`
        : "Couldn't sign in. Try again.";

/** Wisdawn ID + the short code shown on the other device (or given by the owner). */
export async function signInWithCode(id: string, code: string) {
  const c = await client();
  const token = code.replace(/\D/g, "");
  if (!cleanId(id)) throw new Error("Type your Wisdawn ID.");
  if (token.length < 6 || token.length > 10) throw new Error("Type the code from your other device.");
  const { data, error } = await c.auth.verifyOtp({ email: loginAlias(id), token, type: "email" });
  if (error || !data.session) throw new Error(friendly(error?.message));
  return cleanId(id);
}

/** The token in a scanned QR sign-in link. */
export async function signInWithToken(tokenHash: string) {
  const c = await client();
  const { data, error } = await c.auth.verifyOtp({ token_hash: tokenHash, type: "email" });
  if (error || !data.session) throw new Error(friendly(error?.message));
  return data.session;
}

/** Wisdawn ID + saved recovery code (used once). */
export async function recoverWithCode(id: string, code: string) {
  const r = await fetch("/api/account/recover", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, code }) });
  const j = (await r.json().catch(() => ({}))) as { token?: string; error?: string };
  if (r.status === 429) throw new Error("Too many tries. Wait 15 minutes and try again.");
  if (!r.ok || !j.token) throw new Error(j.error ?? "That didn't work. Try again.");
  await signInWithToken(j.token);
  return cleanId(id);
}

/** A one-time code (and QR link) for signing this account in on another device. */
export async function makeDeviceCode(): Promise<{ id: string; code: string; link: string }> {
  const r = await fetch("/api/account/device-code", { method: "POST", headers: await bearer() });
  const j = (await r.json().catch(() => ({}))) as { id?: string; code?: string; token?: string; error?: string };
  if (!r.ok || !j.code || !j.token || !j.id) throw new Error(j.error ?? "Couldn't make a code. Try again.");
  return { id: j.id, code: j.code, link: `${window.location.origin}/login?signin=${encodeURIComponent(j.token)}` };
}

/** A new recovery code for the signed-in account (replaces any older one). */
export async function makeRecoveryCode(): Promise<{ id: string; code: string }> {
  const r = await fetch("/api/account/recovery-code", { method: "POST", headers: await bearer() });
  const j = (await r.json().catch(() => ({}))) as { id?: string; code?: string; error?: string };
  if (!r.ok || !j.code || !j.id) throw new Error(j.error ?? "Couldn't make a recovery code. Try again.");
  return { id: j.id, code: j.code };
}

import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

export const PASSKEY_SITE = "wisdawn-mu.vercel.app";

export type PasskeyStatus = { ok: boolean; status: number | null; rpId: string | null; matches: boolean; error: string | null };

/**
 * The route browsers use to reach the cloud (/sb on Wisdawn's own address, forwarded to Supabase), checked the way
 * a browser would call it. Returns the status code and, when it fails, the first words of the answer.
 */
export async function proxyStatus(): Promise<{ status: number | null; note: string | null; post: number | null; postNote: string | null }> {
  if (!SUPABASE_KEY) return { status: null, note: "not configured", post: null, postNote: null };
  const out = { status: null as number | null, note: null as string | null, post: null as number | null, postNote: null as string | null };
  try {
    const r = await fetch(`https://${PASSKEY_SITE}/sb/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY }, cache: "no-store" });
    const text = await r.text().catch(() => "");
    out.status = r.status;
    out.note = r.ok ? (/passkeys_enabled"\s*:\s*true/.test(text) ? "passkeys on" : "answered") : text.slice(0, 160);
  } catch (e) {
    out.note = e instanceof Error ? e.message : "no answer";
  }
  // A passkey sign-in starts with a POST: the same call the sign-in page makes, through the same route.
  try {
    const r = await fetch(`https://${PASSKEY_SITE}/sb/auth/v1/passkeys/authentication/options`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "content-type": "application/json", origin: `https://${PASSKEY_SITE}` },
      body: "{}",
      cache: "no-store",
    });
    const text = await r.text().catch(() => "");
    out.post = r.status;
    const rp = /"rpId"\s*:\s*"([^"]+)"/.exec(text)?.[1];
    out.postNote = r.ok ? (rp ? `challenge for ${rp}` : "answered") : text.slice(0, 160);
  } catch (e) {
    out.postNote = e instanceof Error ? e.message : "no answer";
  }
  return out;
}

/**
 * Asks the Wisdawn cloud for a passkey sign-in challenge (which creates nothing and expires on its own) and reports
 * only whether it answered and which site its passkeys are made for. A passkey works only on that site.
 */
export async function passkeyStatus(): Promise<PasskeyStatus> {
  if (!SUPABASE_URL || !SUPABASE_KEY) return { ok: false, status: null, rpId: null, matches: false, error: "The Wisdawn cloud isn't configured on this deployment." };
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/passkeys/authentication/options`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "content-type": "application/json" },
      body: "{}",
      cache: "no-store",
    });
    const j = (await r.json().catch(() => ({}))) as { options?: { rpId?: string }; msg?: string; message?: string; error_code?: string };
    const rpId = j.options?.rpId ?? null;
    const matches = rpId === PASSKEY_SITE || (rpId ? PASSKEY_SITE.endsWith(`.${rpId}`) : false);
    return { ok: r.ok && matches, status: r.status, rpId, matches, error: r.ok ? null : (j.msg ?? j.message ?? j.error_code ?? "no answer") };
  } catch (e) {
    return { ok: false, status: null, rpId: null, matches: false, error: e instanceof Error ? e.message : "no answer" };
  }
}

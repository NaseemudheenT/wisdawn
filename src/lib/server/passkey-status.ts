import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

export const PASSKEY_SITE = "wisdawn-mu.vercel.app";

export type PasskeyStatus = { ok: boolean; status: number | null; rpId: string | null; matches: boolean; error: string | null };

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

/**
 * Passkey check: can the Wisdawn cloud start a passkey sign-in, and which site are its passkeys made for? A
 * passkey only works on the site it belongs to (its relying party ID), so a wrong setting in Supabase breaks every
 * passkey prompt. This asks Supabase for a sign-in challenge (which creates nothing and expires on its own) and
 * reports only the setting, never the challenge or any account.
 */
import { connection } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

const SITE = "wisdawn-mu.vercel.app";

export async function GET() {
  await connection();
  if (!SUPABASE_URL || !SUPABASE_KEY) return Response.json({ ok: false, reason: "The Wisdawn cloud isn't configured on this deployment." });
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/passkeys/authentication/options`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "content-type": "application/json" },
      body: "{}",
      cache: "no-store",
    });
    const j = (await r.json().catch(() => ({}))) as { options?: { rpId?: string; userVerification?: string }; msg?: string; message?: string; error_code?: string };
    const rpId = j.options?.rpId ?? null;
    const matches = rpId === SITE || (rpId ? SITE.endsWith(`.${rpId}`) : false);
    return Response.json(
      {
        ok: r.ok && matches,
        status: r.status,
        rpId,
        site: SITE,
        matches,
        userVerification: j.options?.userVerification ?? null,
        error: r.ok ? null : (j.msg ?? j.message ?? j.error_code ?? "no answer"),
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (e) {
    return Response.json({ ok: false, reason: e instanceof Error ? e.message : "no answer" }, { headers: { "cache-control": "no-store" } });
  }
}

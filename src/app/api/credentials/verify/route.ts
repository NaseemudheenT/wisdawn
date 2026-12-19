/** Check a signed Wisdawn credential (VC-JWT): the signature, and whether the record still stands. */
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";
import { checkSignature, signingKeys, siteOrigin } from "@/lib/open-badges";

export async function POST(req: Request) {
  const keys = await signingKeys();
  if (!keys) return Response.json({ error: "no-key" }, { status: 503 });
  let jwt = "";
  try {
    jwt = String(((await req.json()) as { jwt?: string }).jwt ?? "").slice(0, 20000);
  } catch {}
  const res = await checkSignature(jwt, keys, siteOrigin(req));
  if (!res.ok) return Response.json(res);
  let withdrawn: boolean | null = null;
  try {
    const db = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data } = await db.rpc("verify_credential", { p_id: res.id });
    const row = (data as { revoked_at: string | null }[] | null)?.[0];
    withdrawn = row ? Boolean(row.revoked_at) : null;
  } catch {}
  return Response.json({ ok: true, credential: res.credential, id: res.id, withdrawn });
}

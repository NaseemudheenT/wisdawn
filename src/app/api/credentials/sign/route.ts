/**
 * Sign one of your Wisdawn credentials as an Open Badges 3.0 VC-JWT.
 * Send the cloud sign-in token as "Authorization: Bearer …"; only the credential's holder gets a signed copy.
 * Needs CREDENTIAL_SIGNING_KEY on the server; without it this answers 503 and the app says so.
 */
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";
import { openBadge, signCredential, signingKeys, siteOrigin, type CredentialRecord } from "@/lib/open-badges";

export async function POST(req: Request) {
  const keys = await signingKeys();
  if (!keys) return Response.json({ error: "no-key" }, { status: 503 });
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ error: "sign-in" }, { status: 401 });
  let id = "";
  try {
    id = String(((await req.json()) as { id?: string }).id ?? "");
  } catch {}
  if (!/^[0-9a-f-]{36}$/.test(id)) return Response.json({ error: "bad-request" }, { status: 400 });
  const db = createClient(SUPABASE_URL, SUPABASE_KEY, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } });
  // The table's rules let only the holder (or the issuing teacher) read the row.
  const mine = await db.from("credentials").select("id, holder").eq("id", id).maybeSingle();
  if (mine.error) return Response.json({ error: "cloud" }, { status: 502 });
  if (!mine.data) return Response.json({ error: "not-found" }, { status: 404 });
  const pub = await db.rpc("verify_credential", { p_id: id });
  const row = (pub.data as CredentialRecord[] | null)?.[0];
  if (pub.error || !row) return Response.json({ error: "cloud" }, { status: 502 });
  if (row.revoked_at) return Response.json({ error: "withdrawn" }, { status: 410 });
  const origin = siteOrigin(req);
  const credential = openBadge(row, origin);
  const jwt = await signCredential(credential, keys, origin);
  return Response.json({ jwt, credential, verify: `${origin}/verify?id=${id}` });
}

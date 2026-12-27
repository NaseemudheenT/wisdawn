/**
 * Is this request from Wisdawn's owner? Asked of the database with the caller's own sign-in token (is_app_owner),
 * never trusted from the browser, a public Wisdawn ID or a client-side flag.
 */
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

export async function isOwner(req: Request) {
  const token = /^Bearer\s+(.+)$/i.exec(req.headers.get("authorization") ?? "")?.[1];
  if (!token || !SUPABASE_URL || !SUPABASE_KEY) return false;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_app_owner`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: "{}",
      cache: "no-store",
    });
    return r.ok && (await r.json()) === true;
  } catch {
    return false;
  }
}

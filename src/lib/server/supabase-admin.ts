/**
 * Server-only access to the Wisdawn cloud. The service key (SUPABASE_SERVICE_ROLE_KEY) is read from the server's
 * environment, never sent to the browser and never logged. Also checks a learner's own sign-in token.
 */
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

export const adminReady = () => Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

/** The signed-in user behind a request's bearer token, or null. */
export async function userFrom(req: Request): Promise<{ id: string } | null> {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!r.ok) return null;
  const j = (await r.json()) as { id?: string };
  return j.id ? { id: j.id } : null;
}

/** Calls a database function as the user (so the database's own rules apply). */
export async function rpcAsUser<T>(req: Request, fn: string, args: Record<string, unknown>): Promise<T | null> {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(args), cache: "no-store" });
  return r.ok ? ((await r.json()) as T) : null;
}

/** A request to the cloud's tables with the service key (server only). */
export async function admin(path: string, init: RequestInit = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("service key missing");
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, cache: "no-store", headers: { ...adminHeaders(key), "content-type": "application/json", ...(init.headers ?? {}) } });
}

/**
 * Headers for the server key. New Supabase secret keys (sb_secret_…) go on the apikey header only (they are not
 * JWTs); a legacy service_role key (a JWT) goes on both.
 */
export function adminHeaders(key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""): Record<string, string> {
  return key.startsWith("sb_") ? { apikey: key } : { apikey: key, authorization: `Bearer ${key}` };
}

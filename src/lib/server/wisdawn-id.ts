/**
 * Reserves the signed-in account's Wisdawn ID in the cloud, on Wisdawn's server (used when a password is set for an
 * account whose ID has not reached the cloud yet). The database function assign_wisdawn_id does the reserving as the
 * user, under the database's own rules; this only decides what to ask for and explains every refusal in plain words.
 * It never hands out an ID that belongs to another account or is reserved, and never makes a second account for a
 * person who already has one: they are sent to sign in instead.
 */
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase-config";
import { cleanId } from "@/lib/password-login";
import { admin } from "@/lib/server/supabase-admin";

export const WISDAWN_ID = /^[a-z]{2,12}\.[a-z]{6,24}$/;

export type Reserved = { id: string } | { error: string; status: number; code: "cloud" | "id-taken" | "id-reserved" | "no-name" | "db" };

const UNREACHABLE = { error: "The Wisdawn cloud didn't answer just now. Try again in a moment.", status: 502, code: "cloud" } as const;

export async function reserveWisdawnId(req: Request, uid: string, rawName: string, rawId: string): Promise<Reserved> {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const asked = cleanId(rawId);
  const wanted = WISDAWN_ID.test(asked) ? asked : null;
  if (wanted) {
    const held = await admin(`profiles?handle=eq.${encodeURIComponent(wanted)}&select=id`).catch(() => null);
    if (!held?.ok) return UNREACHABLE;
    const rows = (await held.json()) as { id: string }[];
    if (rows[0] && rows[0].id !== uid)
      return { error: `${wanted} already has an account in the Wisdawn cloud. To use it on this device, sign in to it: on the sign-in page, tap “Forgot password?”.`, status: 409, code: "id-taken" };
    const res = await admin(`reserved_handles?handle=eq.${encodeURIComponent(wanted)}&select=handle`).catch(() => null);
    if (res?.ok && ((await res.json()) as unknown[]).length && !rows[0])
      return { error: `${wanted} is reserved. Sign in to that account first: on the sign-in page, tap “Forgot password?”.`, status: 409, code: "id-reserved" };
  }
  // The name the ID is made from: the one saved in setup, or else the first part of the ID this device shows.
  let name = rawName.trim().slice(0, 60);
  if (!name || /^learner$/i.test(name)) {
    const part = wanted?.split(".")[0] ?? "";
    name = part ? part[0].toUpperCase() + part.slice(1) : "";
  }
  if (!name) return { error: "Add your name first (Settings, then Profile), then set your password.", status: 400, code: "no-name" };
  const call = (args: Record<string, unknown>) =>
    fetch(`${SUPABASE_URL}/rest/v1/rpc/assign_wisdawn_id`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store",
    }).catch(() => null);
  let r = await call({ display: name, wanted });
  // A database from before 25 December has the one-argument version.
  if (r?.status === 404) r = await call({ display: name });
  if (!r) return UNREACHABLE;
  if (!r.ok) {
    const j = (await r.json().catch(() => ({}))) as { message?: string };
    if (/does not exist|schema cache|could not find the function/i.test(j.message ?? ""))
      return { error: "The Wisdawn database needs its latest update: the owner runs supabase/LATEST_UPDATE.sql once in Supabase.", status: 503, code: "db" };
    return { error: `The Wisdawn cloud couldn't save your ID (${j.message ?? `error ${r.status}`}). Try again in a moment.`, status: 502, code: "cloud" };
  }
  const id = String(await r.json().catch(() => ""));
  return WISDAWN_ID.test(id) ? { id } : UNREACHABLE;
}

/**
 * The signed-in account's own profile in the Wisdawn cloud: read its Wisdawn ID and number, and save the part others
 * may see (name, avatar, level, country, whether friends can find it, the age band that keeps young learners with
 * young learners). Done by Wisdawn's server for this account only (lib/server/people.ts).
 */
import { connection } from "next/server";
import { admin } from "@/lib/server/supabase-admin";
import { fail, json, profileOf, signedIn } from "@/lib/server/people";

export async function GET(req: Request) {
  await connection();
  const u = await signedIn(req);
  if (u instanceof Response) return u;
  const p = await profileOf(u.id).catch(() => undefined);
  if (p === undefined) return fail(502, "The Wisdawn cloud didn't answer just now. Try again in a moment.");
  return json({ ok: true, handle: p?.handle ?? null, wis_number: p?.wis_number ?? null, display_name: p?.display_name ?? null, discoverable: p?.discoverable ?? true });
}

export async function POST(req: Request) {
  await connection();
  const u = await signedIn(req);
  if (u instanceof Response) return u;
  const raw = await req.text();
  if (raw.length > 16_000) return fail(413, "That profile is too large.");
  let b: { name?: unknown; look?: unknown; level?: unknown; country?: unknown; discoverable?: unknown; ageBand?: unknown };
  try {
    b = JSON.parse(raw);
  } catch {
    return fail(400, "That profile couldn't be read.");
  }
  const str = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : null);
  const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof b.name === "string" && b.name.trim()) row.display_name = str(b.name, 60);
  if (b.look && typeof b.look === "object") row.look = b.look;
  if (typeof b.level === "string") row.level = str(b.level, 40);
  if (typeof b.country === "string") row.country = str(b.country, 60);
  if (typeof b.discoverable === "boolean") row.discoverable = b.discoverable;
  if (b.ageBand === "child" || b.ageBand === "teen" || b.ageBand === "adult") row.age_band = b.ageBand;
  const r = await admin(`profiles?id=eq.${u.id}`, { method: "PATCH", headers: { prefer: "return=representation" }, body: JSON.stringify(row) }).catch(() => null);
  if (!r?.ok) return fail(502, "The Wisdawn cloud didn't save your profile just now. Try again in a moment.");
  const rows = (await r.json()) as unknown[];
  // No profile row yet (the Wisdawn ID is reserved later): make one, without an ID.
  if (!rows.length) {
    const ins = await admin("profiles", { method: "POST", headers: { prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ id: u.id, ...row }) }).catch(() => null);
    if (!ins?.ok) return fail(502, "The Wisdawn cloud didn't save your profile just now. Try again in a moment.");
  }
  return json({ ok: true });
}

/**
 * The owner's view of everyone on Wisdawn, built on the server with the service key (only after the database has
 * confirmed the caller is the owner, lib/server/owner.ts): every sign-in account, its profile, when and where it was
 * last on Wisdawn, its device, and whether it finished setup. Also the owner's deletions.
 */
import { SUPABASE_URL } from "@/lib/supabase-config";
import { admin, adminHeaders } from "@/lib/server/supabase-admin";

export type WorldPerson = {
  id: string;
  handle: string | null;
  name: string | null;
  band: string | null;
  country: string | null;
  seenCountry: string | null;
  seenCity: string | null;
  device: string | null;
  lastSeen: string | null;
  joined: string;
  finished: boolean;
  anonymous: boolean;
  owner: boolean;
  member: boolean;
  wisNumber: number | null;
};

type AuthUser = { id: string; created_at: string; last_sign_in_at?: string | null; is_anonymous?: boolean; app_metadata?: Record<string, unknown> };

async function allUsers(): Promise<AuthUser[]> {
  const out: AuthUser[] = [];
  for (let page = 1; page <= 20; page++) {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users?page=${page}&per_page=500`, { headers: adminHeaders(), cache: "no-store" });
    if (!r.ok) throw new Error(`auth ${r.status}`);
    const j = (await r.json()) as { users?: AuthUser[] };
    const users = j.users ?? [];
    out.push(...users);
    if (users.length < 500) break;
  }
  return out;
}

const latest = (...t: (string | null | undefined)[]) => t.filter(Boolean).sort().at(-1) ?? null;

export async function worldPeople(): Promise<WorldPerson[]> {
  const [users, profR, ownR, memR] = await Promise.all([
    allUsers(),
    admin("profiles?select=id,handle,display_name,age_band,country,wis_number"),
    admin("app_owner_accounts?select=user_id").catch(() => null),
    admin("royal_customers?select=user_id,ends_at,status").catch(() => null),
  ]);
  const profiles = new Map(((profR.ok ? await profR.json() : []) as { id: string; handle: string | null; display_name: string | null; age_band: string | null; country: string | null; wis_number: number | null }[]).map((p) => [p.id, p]));
  const owners = new Set(((ownR?.ok ? await ownR.json() : []) as { user_id: string }[]).map((o) => o.user_id));
  const now = Date.now();
  const members = new Set(
    ((memR?.ok ? await memR.json() : []) as { user_id: string; ends_at: string | null; status: string | null }[])
      .filter((m) => (!m.ends_at || Date.parse(m.ends_at) > now) && ["active", "trialing", null].includes(m.status))
      .map((m) => m.user_id),
  );
  return users
    .map((u) => {
      const p = profiles.get(u.id);
      const m = u.app_metadata ?? {};
      return {
        id: u.id,
        handle: p?.handle ?? null,
        name: p?.display_name ?? null,
        band: p?.age_band ?? null,
        country: p?.country ?? null,
        seenCountry: (m.wd_country as string | null) ?? null,
        seenCity: (m.wd_city as string | null) ?? null,
        device: (m.wd_device as string | null) ?? null,
        lastSeen: latest(m.wd_seen as string | null, u.last_sign_in_at),
        joined: u.created_at,
        finished: Boolean(p?.handle),
        anonymous: Boolean(u.is_anonymous),
        owner: owners.has(u.id),
        member: members.has(u.id),
        wisNumber: p?.wis_number ?? null,
      };
    })
    .sort((a, b) => Date.parse(b.lastSeen ?? b.joined) - Date.parse(a.lastSeen ?? a.joined));
}

/** Deletes one account for good: its files first, then the account (the database removes everything linked). */
export async function deleteAccount(id: string) {
  try {
    const r = await admin("rpc/account_files", { method: "POST", body: JSON.stringify({ uid: id }) });
    if (r.ok) {
      const files = (await r.json()) as { bucket_id: string; name: string }[];
      const byBucket = new Map<string, string[]>();
      for (const f of files) byBucket.set(f.bucket_id, [...(byBucket.get(f.bucket_id) ?? []), f.name]);
      for (const [bucket, names] of byBucket)
        for (let i = 0; i < names.length; i += 500)
          await fetch(`${SUPABASE_URL}/storage/v1/object/${encodeURIComponent(bucket)}`, { method: "DELETE", headers: { ...adminHeaders(), "content-type": "application/json" }, body: JSON.stringify({ prefixes: names.slice(i, i + 500) }), cache: "no-store" }).catch(() => null);
    }
  } catch {}
  const del = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${id}`, { method: "DELETE", headers: adminHeaders(), cache: "no-store" });
  return del.ok;
}

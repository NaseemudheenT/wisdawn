/**
 * People in the Wisdawn cloud, handled by Wisdawn's server with the service key, so the app never depends on the
 * database giving browsers direct access to the profiles table (that gap showed people "permission denied for table
 * profiles"). Every function acts only for the signed-in account behind the request's own token, and only ever
 * returns the public part of a profile (name, avatar, level, country, Wisdawn ID and number).
 */
import { admin, adminReady, userFrom } from "@/lib/server/supabase-admin";

export type PublicPerson = { id: string; handle: string; display_name: string | null; look: unknown; level: string | null; country: string | null; wis_number: number | null };
type Row = PublicPerson & { discoverable?: boolean; age_band?: string | null; updated_at?: string | null; created_at?: string | null };

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
export const fail = (status: number, error: string) => json({ ok: false, error }, status);

/** The signed-in account behind the request, or a ready-made refusal. */
export async function signedIn(req: Request): Promise<{ id: string } | Response> {
  if (!adminReady()) return fail(503, "Wisdawn's server key isn't set on this deployment.");
  const u = await userFrom(req);
  if (!u || !/^[0-9a-f-]{36}$/i.test(u.id)) return fail(401, "Sign in to your Wisdawn account first.");
  return u;
}

const PUBLIC = "id,handle,display_name,look,level,country,wis_number";

export async function profileOf(id: string, cols = `${PUBLIC},discoverable,age_band`): Promise<Row | null> {
  const r = await admin(`profiles?id=eq.${id}&select=${cols}`);
  if (!r.ok) throw new Error(`cloud ${r.status}`);
  return ((await r.json()) as Row[])[0] ?? null;
}

/** Adults talk with adults, young learners with young learners (the same rule as the database's can_talk). */
export const sameCircle = (a?: string | null, b?: string | null) => ((a ?? "adult") === "adult") === ((b ?? "adult") === "adult");

export async function isSuspended(id: string) {
  const r = await admin(`account_suspensions?user_id=eq.${id}&select=until`).catch(() => null);
  if (!r?.ok) return false;
  const rows = (await r.json()) as { until: string | null }[];
  return rows.some((s) => !s.until || new Date(s.until).getTime() > Date.now());
}

/** Placeholder or test names that are not a real person's profile. */
export const notReal = (name?: string | null) => !name || /^(learner|test|tester|demo|guest|user|admin|bot|robot)\d*$/i.test(name.trim());

/**
 * People you might know: real, discoverable profiles of your own age circle (never young learners and adults across),
 * not you, not already a friend or asked, not suspended, active in the last 120 days; same country first, then the
 * most recently active. Young children (under 13) get no suggestions from strangers.
 */
export async function suggestionsFor(id: string, limit = 12): Promise<PublicPerson[]> {
  const me = await profileOf(id);
  // No age group recorded counts as adult, the same as the database's can_talk rule.
  const band = me?.age_band ?? "adult";
  if (band === "child") return [];
  const since = new Date(Date.now() - 120 * 86400_000).toISOString();
  const [peopleR, friendsR, suspR] = await Promise.all([
    admin(`profiles?select=${PUBLIC},age_band,updated_at&discoverable=is.true&handle=not.is.null&display_name=not.is.null&id=neq.${id}&${circleFilter(band)}&updated_at=gte.${since}&order=updated_at.desc&limit=200`),
    admin(`friendships?select=requester,addressee&or=(requester.eq.${id},addressee.eq.${id})`),
    admin(`account_suspensions?select=user_id,until`),
  ]);
  if (!peopleR.ok) throw new Error(`cloud ${peopleR.status}`);
  const people = (await peopleR.json()) as Row[];
  const known = new Set<string>(friendsR.ok ? ((await friendsR.json()) as { requester: string; addressee: string }[]).flatMap((f) => [f.requester, f.addressee]) : []);
  const now = Date.now();
  const suspended = new Set<string>(suspR.ok ? ((await suspR.json()) as { user_id: string; until: string | null }[]).filter((s) => !s.until || new Date(s.until).getTime() > now).map((s) => s.user_id) : []);
  const mine = (me?.country ?? "").toLowerCase();
  return people
    .filter((p) => !known.has(p.id) && !suspended.has(p.id) && !notReal(p.display_name))
    .sort((a, b) => Number((b.country ?? "").toLowerCase() === mine && mine !== "") - Number((a.country ?? "").toLowerCase() === mine && mine !== ""))
    .slice(0, limit)
    .map(({ id: pid, handle, display_name, look, level, country, wis_number }) => ({ id: pid, handle, display_name, look, level, country, wis_number }));
}

/** The PostgREST filter for one age circle: adults (or no age group recorded), or exactly that young group. */
const circleFilter = (band: string) => (band === "adult" ? "or=(age_band.eq.adult,age_band.is.null)" : `age_band=eq.${band}`);

/**
 * People this account can find: by exact Wisdawn ID or 10-digit number, or for teens and adults by name (two letters
 * or more). Findable, real, same age circle (young children: only with young children, and only by exact ID or
 * number), not suspended, never yourself.
 */
export async function findPeopleFor(id: string, raw: string, limit = 8): Promise<PublicPerson[]> {
  const q = raw.trim().replace(/^@/, "").toLowerCase();
  const digits = q.replace(/\s/g, "");
  const me = await profileOf(id);
  const band = me?.age_band ?? "adult";
  const base = `profiles?select=${PUBLIC}&discoverable=is.true&handle=not.is.null&id=neq.${id}&${circleFilter(band)}&limit=${limit}`;
  let filter: string | null = null;
  let byName = false;
  if (/^\d{10}$/.test(digits)) filter = `wis_number=eq.${digits}`;
  else if (/^[a-z0-9_.-]{2,40}$/.test(q) && q.includes(".")) filter = `handle=eq.${encodeURIComponent(q)}`;
  else if (band !== "child") {
    const words = q.replace(/[^\p{L}\p{N} .-]/gu, "").trim().slice(0, 40);
    if (words.length >= 2) {
      const w = encodeURIComponent(words.replace(/[,()*]/g, ""));
      filter = `or=(display_name.ilike.*${w}*,handle.ilike.${w}*)&order=updated_at.desc`;
      byName = true;
    }
  }
  if (!filter) return [];
  const [r, suspR] = await Promise.all([admin(`${base}&${filter}`), admin(`account_suspensions?select=user_id,until`)]);
  if (!r.ok) throw new Error(`cloud ${r.status}`);
  const now = Date.now();
  const suspended = new Set<string>(suspR.ok ? ((await suspR.json()) as { user_id: string; until: string | null }[]).filter((s) => !s.until || new Date(s.until).getTime() > now).map((s) => s.user_id) : []);
  return ((await r.json()) as Row[])
    // Someone found by their exact ID or number is shown even before they have set a name; a name search lists real names only.
    .filter((p) => !suspended.has(p.id) && (!byName || !notReal(p.display_name)))
    .map(({ id: pid, handle, display_name, look, level, country, wis_number }) => ({ id: pid, handle, display_name, look, level, country, wis_number }));
}

/** "iPad · Safari", "Windows · Chrome", from the browser's user agent. */
export function deviceOf(ua: string) {
  const os = /iPad|Macintosh.*Mobile/.test(ua) ? "iPad" : /iPhone/.test(ua) ? "iPhone" : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android phone" : "Android tablet") : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "Mac" : /CrOS/.test(ua) ? "Chromebook" : /Linux/.test(ua) ? "Linux" : "Device";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  return `${os} · ${browser}`;
}

/**
 * Friend requests, done by Wisdawn's server for the signed-in account (lib/server/people.ts): ask someone who can be
 * found (or who asked you), accept a request made to you, or remove a friend or request. Young learners and adults
 * are never connected (the database's own can_talk rule), and a suspended account can't ask anyone.
 */
import { connection } from "next/server";
import { admin } from "@/lib/server/supabase-admin";
import { fail, isSuspended, json, profileOf, sameCircle, signedIn } from "@/lib/server/people";

export async function POST(req: Request) {
  await connection();
  const u = await signedIn(req);
  if (u instanceof Response) return u;
  const b = (await req.json().catch(() => ({}))) as { action?: unknown; id?: unknown };
  const other = typeof b.id === "string" && /^[0-9a-f-]{36}$/i.test(b.id) ? b.id : null;
  if (!other || other === u.id) return fail(400, "Choose someone else.");
  if (b.action === "add") {
    if (await isSuspended(u.id)) return fail(403, "Your account can't send friend requests right now.");
    const [me, them] = await Promise.all([profileOf(u.id), profileOf(other)]).catch(() => [undefined, undefined]);
    if (them === undefined) return fail(502, "The Wisdawn cloud didn't answer just now. Try again in a moment.");
    if (!them?.handle) return fail(404, "That Wisdawn account wasn't found.");
    const asked = await admin(`friendships?requester=eq.${other}&addressee=eq.${u.id}&select=status`).then((r) => (r.ok ? r.json() : [])) as { status: string }[];
    if (!them.discoverable && !asked.length) return fail(404, "That Wisdawn account wasn't found.");
    if (!sameCircle(me?.age_band, them.age_band)) return fail(403, "Young learners and adults connect only through their teachers and classes.");
    // They already asked you: asking back means yes.
    if (asked.length) {
      const r = await admin(`friendships?requester=eq.${other}&addressee=eq.${u.id}`, { method: "PATCH", body: JSON.stringify({ status: "accepted" }) });
      return r.ok ? json({ ok: true, status: "accepted" }) : fail(502, "That didn't go through. Try again.");
    }
    const r = await admin("friendships", { method: "POST", headers: { prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ requester: u.id, addressee: other, status: "pending" }) });
    return r.ok || r.status === 409 ? json({ ok: true, status: "pending" }) : fail(502, "That didn't go through. Try again.");
  }
  if (b.action === "accept") {
    const r = await admin(`friendships?requester=eq.${other}&addressee=eq.${u.id}&status=eq.pending`, { method: "PATCH", headers: { prefer: "return=representation" }, body: JSON.stringify({ status: "accepted" }) });
    if (!r.ok) return fail(502, "That didn't go through. Try again.");
    return ((await r.json()) as unknown[]).length ? json({ ok: true }) : fail(404, "That request is no longer there.");
  }
  if (b.action === "remove") {
    const r = await admin(`friendships?or=(and(requester.eq.${u.id},addressee.eq.${other}),and(requester.eq.${other},addressee.eq.${u.id}))`, { method: "DELETE" });
    return r.ok ? json({ ok: true }) : fail(502, "That didn't go through. Try again.");
  }
  return fail(400, "Unknown action.");
}

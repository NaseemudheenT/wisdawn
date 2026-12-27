/**
 * Removes unfinished sign-ups: accounts the app opened for setup (anonymous) that never finished it (no Wisdawn ID)
 * and are more than 7 days old. Owner only, after the owner confirms in the console.
 */
import { connection } from "next/server";
import { adminReady } from "@/lib/server/supabase-admin";
import { isOwner } from "@/lib/server/owner";
import { deleteAccount, worldPeople } from "@/lib/server/owner-people";
import { fail, json } from "@/lib/server/people";

export async function POST(req: Request) {
  await connection();
  if (!adminReady()) return fail(503, "The server key isn't set on this deployment.");
  if (!(await isOwner(req))) return fail(403, "Only Wisdawn's owner can do this.");
  const week = Date.now() - 7 * 86400_000;
  const stale = (await worldPeople()).filter((p) => p.anonymous && !p.finished && !p.owner && Date.parse(p.joined) < week);
  let removed = 0;
  for (const p of stale) if (await deleteAccount(p.id)) removed++;
  return json({ ok: true, removed });
}

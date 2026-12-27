/**
 * For someone who has lost every device and has no recovery code: the owner makes a one-time sign-in code for their
 * Wisdawn ID, after checking who they are. Owner only (the database confirms the owner from the sign-in token).
 */
import { connection } from "next/server";
import { adminReady } from "@/lib/server/supabase-admin";
import { isOwner } from "@/lib/server/owner";
import { oneTimeSignIn, uidOf } from "@/lib/server/account-recovery";
import { cleanId } from "@/lib/password-login";
import { rateLimit, tooMany } from "@/lib/server/rate-limit";

const noStore = { "cache-control": "no-store" };
export async function POST(req: Request) {
  await connection();
  if (!(await isOwner(req))) return Response.json({ error: "Owner only." }, { status: 403, headers: noStore });
  const limited = rateLimit(req, "owner-code", 10);
  if (!limited.ok) return tooMany(limited.retryAfter);
  if (!adminReady()) return Response.json({ error: "This needs the Wisdawn server key on Vercel." }, { status: 503, headers: noStore });
  const b = ((await req.json().catch(() => ({}))) ?? {}) as { id?: unknown };
  const id = typeof b.id === "string" ? cleanId(b.id).slice(0, 60) : "";
  const uid = id ? await uidOf(id) : null;
  if (!uid) return Response.json({ error: "No account has that Wisdawn ID." }, { status: 404, headers: noStore });
  const t = await oneTimeSignIn(uid, id);
  if (!t) return Response.json({ error: "The Wisdawn cloud couldn't make a code. Try again." }, { status: 502, headers: noStore });
  return Response.json({ id, code: t.code }, { headers: noStore });
}

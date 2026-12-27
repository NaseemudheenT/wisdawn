/**
 * Forgot your password and can't use your passkey: Wisdawn ID + recovery code → a one-time sign-in token (then the
 * app asks for a new password). The same answer for every mismatch, so nobody can learn which IDs exist; a strict
 * limit per visitor stops guessing (a code has about 100 bits of randomness anyway).
 */
import { connection } from "next/server";
import { adminReady } from "@/lib/server/supabase-admin";
import { oneTimeSignIn, uidOf, redeemRecoveryCode } from "@/lib/server/account-recovery";
import { rateLimit, tooMany } from "@/lib/server/rate-limit";

const noStore = { "cache-control": "no-store" };
export async function POST(req: Request) {
  await connection();
  const limited = rateLimit(req, "recover", 5, 15 * 60_000);
  if (!limited.ok) return tooMany(limited.retryAfter);
  if (!adminReady()) return Response.json({ error: "This needs the Wisdawn server key on Vercel." }, { status: 503, headers: noStore });
  const b = ((await req.json().catch(() => ({}))) ?? {}) as { id?: unknown; code?: unknown };
  const id = typeof b.id === "string" ? b.id.slice(0, 60) : "";
  const code = typeof b.code === "string" ? b.code.slice(0, 60) : "";
  const nope = () => Response.json({ error: "That Wisdawn ID and recovery code don't match." }, { status: 400, headers: noStore });
  const uid = id && code ? await uidOf(id) : null;
  if (!uid || !(await redeemRecoveryCode(uid, code))) return nope();
  const t = await oneTimeSignIn(uid, id.trim().toLowerCase().replace(/^@+/, ""));
  if (!t) return Response.json({ error: "The Wisdawn cloud couldn't sign you in. Try again in a minute." }, { status: 502, headers: noStore });
  return Response.json({ token: t.token }, { headers: noStore });
}

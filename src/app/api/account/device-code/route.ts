/**
 * "Sign in on another device": a device that is still signed in asks for a one-time code for its own account. The
 * other device types the code with the Wisdawn ID (or scans the QR) and is signed in. The request must carry the
 * person's own sign-in token.
 */
import { connection } from "next/server";
import { adminReady, userFrom } from "@/lib/server/supabase-admin";
import { handleOf, oneTimeSignIn } from "@/lib/server/account-recovery";
import { rateLimit, tooMany } from "@/lib/server/rate-limit";

const noStore = { "cache-control": "no-store" };
export async function POST(req: Request) {
  await connection();
  const limited = rateLimit(req, "device-code", 6);
  if (!limited.ok) return tooMany(limited.retryAfter);
  if (!adminReady()) return Response.json({ error: "This needs the Wisdawn server key on Vercel." }, { status: 503, headers: noStore });
  const user = await userFrom(req);
  if (!user) return Response.json({ error: "Sign in on this device first." }, { status: 401, headers: noStore });
  const handle = await handleOf(user.id);
  if (!handle) return Response.json({ error: "Your Wisdawn ID isn't in the cloud yet." }, { status: 409, headers: noStore });
  const t = await oneTimeSignIn(user.id, handle);
  if (!t) return Response.json({ error: "The Wisdawn cloud couldn't make a code. Try again." }, { status: 502, headers: noStore });
  return Response.json({ id: handle, code: t.code, token: t.token }, { headers: noStore });
}

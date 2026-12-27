/** Makes a new recovery code for the signed-in account (shown once; only its hash is stored). */
import { connection } from "next/server";
import { adminReady, userFrom } from "@/lib/server/supabase-admin";
import { handleOf, newRecoveryCode } from "@/lib/server/account-recovery";
import { rateLimit, tooMany } from "@/lib/server/rate-limit";

const noStore = { "cache-control": "no-store" };
export async function POST(req: Request) {
  await connection();
  const limited = rateLimit(req, "recovery-code", 5);
  if (!limited.ok) return tooMany(limited.retryAfter);
  if (!adminReady()) return Response.json({ error: "This needs the Wisdawn server key on Vercel." }, { status: 503, headers: noStore });
  const user = await userFrom(req);
  if (!user) return Response.json({ error: "Sign in first." }, { status: 401, headers: noStore });
  const handle = await handleOf(user.id);
  if (!handle) return Response.json({ error: "Your Wisdawn ID isn't in the cloud yet." }, { status: 409, headers: noStore });
  const code = await newRecoveryCode(user.id);
  if (!code) return Response.json({ error: "The Wisdawn cloud couldn't save it. Try again." }, { status: 502, headers: noStore });
  return Response.json({ id: handle, code }, { headers: noStore });
}

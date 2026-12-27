/**
 * Sets (or changes) the password of the signed-in account, so it can also sign in with its Wisdawn ID and that
 * password. The request must carry the person's own sign-in token; the password goes only to that account. The
 * server key attaches the private login name (lib/password-login.ts) and marks it confirmed, so no email is sent.
 * If the account's Wisdawn ID hasn't reached the cloud yet, it is reserved here first (lib/server/wisdawn-id.ts).
 * Nothing here is logged.
 */
import { connection } from "next/server";
import { SUPABASE_URL } from "@/lib/supabase-config";
import { admin, adminHeaders, adminReady, userFrom } from "@/lib/server/supabase-admin";
import { loginAlias, passwordProblem } from "@/lib/password-login";
import { reserveWisdawnId } from "@/lib/server/wisdawn-id";

const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  await connection();
  if (!adminReady()) return fail(503, "Password sign-in needs the Wisdawn server key (SUPABASE_SERVICE_ROLE_KEY) on Vercel.");
  const user = await userFrom(req);
  if (!user || !/^[0-9a-f-]{36}$/i.test(user.id)) return fail(401, "Sign in first, then set your password.");
  const body = (await req.json().catch(() => ({}))) as { password?: unknown; id?: unknown; name?: unknown };
  const password = typeof body.password === "string" ? body.password : "";
  const problem = passwordProblem(password);
  if (problem) return fail(400, problem);
  const r = await admin(`profiles?id=eq.${user.id}&select=handle`).catch(() => null);
  if (!r?.ok) return fail(502, "The Wisdawn cloud didn't answer just now. Try again in a moment.");
  const rows = (await r.json()) as { handle?: string | null }[];
  let handle = rows[0]?.handle ?? null;
  if (!handle) {
    const got = await reserveWisdawnId(req, user.id, typeof body.name === "string" ? body.name : "", typeof body.id === "string" ? body.id : "");
    if ("error" in got) return Response.json({ ok: false, error: got.error, code: got.code }, { status: got.status, headers: { "cache-control": "no-store" } });
    handle = got.id;
  }
  const up = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${user.id}`, {
    method: "PUT",
    headers: { ...adminHeaders(), "content-type": "application/json" },
    body: JSON.stringify({ email: loginAlias(handle), password, email_confirm: true }),
    cache: "no-store",
  });
  if (!up.ok) {
    const j = (await up.json().catch(() => ({}))) as { msg?: string; message?: string; error_description?: string };
    return fail(502, `The Wisdawn cloud didn't accept the password (${j.msg ?? j.message ?? j.error_description ?? up.status}).`);
  }
  return Response.json({ ok: true, id: handle }, { headers: { "cache-control": "no-store" } });
}

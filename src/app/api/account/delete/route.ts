import { connection } from "next/server";
import { SUPABASE_URL } from "@/lib/supabase-config";
import { admin, adminHeaders, adminReady, userFrom } from "@/lib/server/supabase-admin";

/**
 * Deletes the signed-in Wisdawn account for good: first the files it uploaded (reels, files shared in chats),
 * then the account itself. Every table row belonging to it goes with it (the database cascades). Payment records,
 * if any, are kept without the account link, as accounting law requires. Only the account's own sign-in token can
 * ask for this, and the app asks for Face ID first.
 */
export async function POST(req: Request) {
  await connection();
  const user = await userFrom(req).catch(() => null);
  if (!user) return Response.json({ ok: false, error: "Sign in to your Wisdawn account first." }, { status: 401 });
  if (!adminReady()) return Response.json({ ok: false, error: "Account deletion isn't available yet: the server key isn't set." }, { status: 503 });

  // 1. Files.
  try {
    const r = await admin("rpc/account_files", { method: "POST", body: JSON.stringify({ uid: user.id }) });
    if (r.ok) {
      const files = (await r.json()) as { bucket_id: string; name: string }[];
      const byBucket = new Map<string, string[]>();
      for (const f of files) byBucket.set(f.bucket_id, [...(byBucket.get(f.bucket_id) ?? []), f.name]);
      for (const [bucket, prefixes] of byBucket) {
        for (let i = 0; i < prefixes.length; i += 500) {
          await fetch(`${SUPABASE_URL}/storage/v1/object/${encodeURIComponent(bucket)}`, {
            method: "DELETE",
            headers: { ...adminHeaders(), "content-type": "application/json" },
            body: JSON.stringify({ prefixes: prefixes.slice(i, i + 500) }),
            cache: "no-store",
          }).catch(() => null);
        }
      }
    }
  } catch {}

  // 2. The account (and, through the database, everything linked to it).
  const del = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${user.id}`, { method: "DELETE", headers: adminHeaders(), cache: "no-store" }).catch(() => null);
  if (!del?.ok) return Response.json({ ok: false, error: "Your account couldn't be deleted right now. Try again in a moment." }, { status: 502 });
  return Response.json({ ok: true });
}
